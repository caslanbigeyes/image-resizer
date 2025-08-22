from flask import Flask, request, jsonify, render_template, send_file
from flask_cors import CORS
from PIL import Image
import os
import zipfile
import io
import uuid
from datetime import datetime
import shutil
from config import Config

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)

# 配置
UPLOAD_FOLDER = 'static/uploads'
PROCESSED_FOLDER = 'static/processed'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'}

# 确保目录存在
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(PROCESSED_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def resize_image(image_path, width, height, mode='contain'):
    """
    调整图片尺寸
    mode: 'contain' - 保持比例, 'cover' - 填充, 'stretch' - 强制拉伸
    """
    with Image.open(image_path) as img:
        original_width, original_height = img.size
        
        if mode == 'stretch':
            # 强制拉伸到指定尺寸
            resized_img = img.resize((width, height), Image.Resampling.LANCZOS)
        elif mode == 'contain':
            # 保持比例，适应容器
            img.thumbnail((width, height), Image.Resampling.LANCZOS)
            resized_img = Image.new('RGB', (width, height), (255, 255, 255))
            paste_x = (width - img.width) // 2
            paste_y = (height - img.height) // 2
            resized_img.paste(img, (paste_x, paste_y))
        elif mode == 'cover':
            # 保持比例，填充容器
            ratio = max(width / original_width, height / original_height)
            new_width = int(original_width * ratio)
            new_height = int(original_height * ratio)
            img = img.resize((new_width, new_height), Image.Resampling.LANCZOS)
            
            # 裁剪到目标尺寸
            left = (new_width - width) // 2
            top = (new_height - height) // 2
            right = left + width
            bottom = top + height
            resized_img = img.crop((left, top, right, bottom))
        
        return resized_img

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/upload', methods=['POST'])
def upload_files():
    if 'files' not in request.files:
        return jsonify({'error': '没有选择文件'}), 400
    
    files = request.files.getlist('files')
    width = int(request.form.get('width', 800))
    height = int(request.form.get('height', 600))
    mode = request.form.get('mode', 'contain')
    
    if not files or all(file.filename == '' for file in files):
        return jsonify({'error': '没有选择有效文件'}), 400
    
    # 创建唯一的处理会话ID
    session_id = str(uuid.uuid4())
    session_folder = os.path.join(PROCESSED_FOLDER, session_id)
    os.makedirs(session_folder, exist_ok=True)
    
    processed_files = []
    errors = []
    
    for file in files:
        if file and allowed_file(file.filename):
            try:
                # 保存原始文件
                filename = file.filename
                file_path = os.path.join(UPLOAD_FOLDER, filename)
                file.save(file_path)
                
                # 处理图片
                resized_img = resize_image(file_path, width, height, mode)
                
                # 保存处理后的图片
                name, ext = os.path.splitext(filename)
                processed_filename = f"{name}_resized_{width}x{height}{ext}"
                processed_path = os.path.join(session_folder, processed_filename)
                
                # 保持原始格式
                if ext.lower() in ['.jpg', '.jpeg']:
                    resized_img.save(processed_path, 'JPEG', quality=95)
                elif ext.lower() == '.png':
                    resized_img.save(processed_path, 'PNG')
                else:
                    resized_img.save(processed_path)
                
                processed_files.append({
                    'original_name': filename,
                    'processed_name': processed_filename,
                    'size': f"{width}x{height}",
                    'path': f"/static/processed/{session_id}/{processed_filename}"
                })
                
                # 删除临时上传文件
                os.remove(file_path)
                
            except Exception as e:
                errors.append(f"处理文件 {file.filename} 时出错: {str(e)}")
        else:
            errors.append(f"不支持的文件格式: {file.filename}")
    
    return jsonify({
        'session_id': session_id,
        'processed_files': processed_files,
        'errors': errors,
        'total_processed': len(processed_files)
    })

@app.route('/download/<session_id>')
def download_batch(session_id):
    """批量下载处理后的图片"""
    session_folder = os.path.join(PROCESSED_FOLDER, session_id)
    
    if not os.path.exists(session_folder):
        return jsonify({'error': '会话不存在'}), 404
    
    # 创建ZIP文件
    memory_file = io.BytesIO()
    
    with zipfile.ZipFile(memory_file, 'w', zipfile.ZIP_DEFLATED) as zf:
        for filename in os.listdir(session_folder):
            file_path = os.path.join(session_folder, filename)
            if os.path.isfile(file_path):
                zf.write(file_path, filename)
    
    memory_file.seek(0)
    
    # 生成下载文件名
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    download_name = f"resized_images_{timestamp}.zip"
    
    return send_file(
        memory_file,
        mimetype='application/zip',
        as_attachment=True,
        download_name=download_name
    )

@app.route('/cleanup/<session_id>', methods=['POST'])
def cleanup_session(session_id):
    """清理会话文件"""
    session_folder = os.path.join(PROCESSED_FOLDER, session_id)
    
    if os.path.exists(session_folder):
        shutil.rmtree(session_folder)
        return jsonify({'message': '清理完成'})
    
    return jsonify({'error': '会话不存在'}), 404

if __name__ == '__main__':
    app.run(debug=app.config['DEBUG'], host=app.config['HOST'], port=app.config['PORT'])