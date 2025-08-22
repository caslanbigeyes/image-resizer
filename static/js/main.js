// 全局变量
let selectedFiles = [];
let currentSessionId = null;

// DOM 元素
const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const fileList = document.getElementById('fileList');
const selectedFilesList = document.getElementById('selectedFiles');
const processBtn = document.getElementById('processBtn');
const progressSection = document.getElementById('progressSection');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const resultsSection = document.getElementById('resultsSection');
const resultsSummary = document.getElementById('resultsSummary');
const resultsGrid = document.getElementById('resultsGrid');
const downloadBtn = document.getElementById('downloadBtn');

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
});

function initializeEventListeners() {
    // 文件输入事件
    fileInput.addEventListener('change', handleFileSelect);
    
    // 拖拽事件
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    uploadArea.addEventListener('click', () => fileInput.click());
    
    // 阻止默认拖拽行为
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });
}

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

function handleDragOver(e) {
    uploadArea.classList.add('dragover');
}

function handleDragLeave(e) {
    uploadArea.classList.remove('dragover');
}

function handleDrop(e) {
    uploadArea.classList.remove('dragover');
    const files = e.dataTransfer.files;
    handleFiles(files);
}

function handleFileSelect(e) {
    const files = e.target.files;
    handleFiles(files);
}

function handleFiles(files) {
    const validFiles = Array.from(files).filter(file => {
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp'];
        return validTypes.includes(file.type);
    });
    
    if (validFiles.length === 0) {
        alert('请选择有效的图片文件！');
        return;
    }
    
    // 添加到选中文件列表
    validFiles.forEach(file => {
        if (!selectedFiles.find(f => f.name === file.name && f.size === file.size)) {
            selectedFiles.push(file);
        }
    });
    
    updateFileList();
    updateProcessButton();
}

function updateFileList() {
    if (selectedFiles.length === 0) {
        fileList.style.display = 'none';
        return;
    }
    
    fileList.style.display = 'block';
    selectedFilesList.innerHTML = '';
    
    selectedFiles.forEach((file, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div class="file-info">
                <span>📷 ${file.name}</span>
                <span class="file-size">(${formatFileSize(file.size)})</span>
            </div>
            <button class="remove-file" onclick="removeFile(${index})">删除</button>
        `;
        selectedFilesList.appendChild(li);
    });
}

function removeFile(index) {
    selectedFiles.splice(index, 1);
    updateFileList();
    updateProcessButton();
}

function clearFiles() {
    selectedFiles = [];
    fileInput.value = '';
    updateFileList();
    updateProcessButton();
    hideResults();
}

function updateProcessButton() {
    processBtn.disabled = selectedFiles.length === 0;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function setSize(width, height) {
    document.getElementById('width').value = width;
    document.getElementById('height').value = height;
}

async function processImages() {
    if (selectedFiles.length === 0) {
        alert('请先选择图片文件！');
        return;
    }
    
    const width = parseInt(document.getElementById('width').value);
    const height = parseInt(document.getElementById('height').value);
    const mode = document.getElementById('mode').value;
    
    if (!width || !height || width <= 0 || height <= 0) {
        alert('请输入有效的宽度和高度！');
        return;
    }
    
    // 显示进度条
    showProgress();
    
    // 准备表单数据
    const formData = new FormData();
    selectedFiles.forEach(file => {
        formData.append('files', file);
    });
    formData.append('width', width);
    formData.append('height', height);
    formData.append('mode', mode);
    
    try {
        // 发送请求
        const response = await fetch('/upload', {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.error) {
            throw new Error(result.error);
        }
        
        // 处理成功
        currentSessionId = result.session_id;
        displayResults(result);
        
    } catch (error) {
        console.error('处理失败:', error);
        alert('处理失败: ' + error.message);
        hideProgress();
    }
}

function showProgress() {
    progressSection.style.display = 'block';
    progressFill.style.width = '0%';
    progressText.textContent = '正在处理图片...';
    
    // 模拟进度
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 90) {
            clearInterval(interval);
            progress = 90;
        }
        progressFill.style.width = progress + '%';
    }, 200);
    
    // 存储interval以便后续清理
    progressSection.dataset.interval = interval;
}

function hideProgress() {
    const interval = progressSection.dataset.interval;
    if (interval) {
        clearInterval(interval);
    }
    progressSection.style.display = 'none';
}

function displayResults(result) {
    // 完成进度条
    progressFill.style.width = '100%';
    progressText.textContent = '处理完成！';
    
    setTimeout(() => {
        hideProgress();
        
        // 显示结果
        resultsSection.style.display = 'block';
        resultsSection.classList.add('fade-in');
        
        // 显示摘要
        resultsSummary.innerHTML = `
            <h4>✅ 处理完成</h4>
            <p>成功处理 <strong>${result.total_processed}</strong> 张图片</p>
            ${result.errors.length > 0 ? `
                <div class="error-list">
                    <h5>⚠️ 处理错误:</h5>
                    <ul>
                        ${result.errors.map(error => `<li>${error}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
        `;
        
        // 显示结果网格
        resultsGrid.innerHTML = '';
        result.processed_files.forEach(file => {
            const div = document.createElement('div');
            div.className = 'result-item';
            div.innerHTML = `
                <img src="${file.path}" alt="${file.processed_name}" loading="lazy">
                <h5>${file.processed_name}</h5>
                <p>尺寸: ${file.size}</p>
                <button class="download-single" onclick="downloadSingle('${file.path}', '${file.processed_name}')">
                    下载此图片
                </button>
            `;
            resultsGrid.appendChild(div);
        });
        
        // 启用批量下载按钮
        downloadBtn.disabled = false;
        
    }, 1000);
}

function hideResults() {
    resultsSection.style.display = 'none';
    currentSessionId = null;
}

async function downloadAll() {
    if (!currentSessionId) {
        alert('没有可下载的文件！');
        return;
    }
    
    try {
        // 创建下载链接
        const link = document.createElement('a');
        link.href = `/download/${currentSessionId}`;
        link.download = `resized_images_${new Date().getTime()}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // 清理服务器文件
        setTimeout(() => {
            fetch(`/cleanup/${currentSessionId}`, { method: 'POST' });
        }, 5000);
        
    } catch (error) {
        console.error('下载失败:', error);
        alert('下载失败: ' + error.message);
    }
}

function downloadSingle(path, filename) {
    const link = document.createElement('a');
    link.href = path;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function startOver() {
    clearFiles();
    hideResults();
    
    // 重置表单
    document.getElementById('width').value = 800;
    document.getElementById('height').value = 600;
    document.getElementById('mode').value = 'contain';
    
    // 滚动到顶部
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 键盘快捷键
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + O 打开文件
    if ((e.ctrlKey || e.metaKey) && e.key === 'o') {
        e.preventDefault();
        fileInput.click();
    }
    
    // Ctrl/Cmd + Enter 开始处理
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (!processBtn.disabled) {
            processImages();
        }
    }
    
    // Escape 清空文件
    if (e.key === 'Escape') {
        clearFiles();
    }
});

// 页面卸载时清理
window.addEventListener('beforeunload', function() {
    if (currentSessionId) {
        navigator.sendBeacon(`/cleanup/${currentSessionId}`, '');
    }
});