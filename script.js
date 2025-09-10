// 密码验证
const PASSWORD = '123456';
let isAuthenticated = false;

// DOM元素
const passwordModal = document.getElementById('passwordModal');
const passwordInput = document.getElementById('passwordInput');
const passwordSubmit = document.getElementById('passwordSubmit');
const passwordError = document.getElementById('passwordError');
const mainContent = document.getElementById('mainContent');

const urlInput = document.getElementById('urlInput');
const parseBtn = document.getElementById('parseBtn');
const parseBtnText = document.getElementById('parseBtnText');
const loadingSpinner = document.getElementById('loadingSpinner');
const resultSection = document.getElementById('resultSection');
const errorMessage = document.getElementById('errorMessage');

const videoTitle = document.getElementById('videoTitle');
const coverImage = document.getElementById('coverImage');
const downloadVideoBtn = document.getElementById('downloadVideo');
const downloadCoverBtn = document.getElementById('downloadCover');

// 密码验证事件
passwordSubmit.addEventListener('click', () => {
    const inputPassword = passwordInput.value.trim();
    if (inputPassword === PASSWORD) {
        isAuthenticated = true;
        passwordModal.style.display = 'none';
        mainContent.style.display = 'block';
        mainContent.classList.add('fade-in');
    } else {
        passwordError.textContent = '密码错误，请重新输入';
        passwordError.style.display = 'block';
        passwordInput.value = '';
    }
});

// 回车键验证密码
passwordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        passwordSubmit.click();
    }
});

// 正则表达式提取HTTP/HTTPS链接
function extractUrl(text) {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const matches = text.match(urlRegex);
    return matches ? matches[0] : null;
}

// 显示错误信息
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    setTimeout(() => {
        errorMessage.style.display = 'none';
    }, 5000);
}

// 显示加载状态
function showLoading() {
    parseBtn.disabled = true;
    parseBtnText.style.display = 'none';
    loadingSpinner.style.display = 'block';
}

// 隐藏加载状态
function hideLoading() {
    parseBtn.disabled = false;
    parseBtnText.style.display = 'block';
    loadingSpinner.style.display = 'none';
}

// API调用函数
async function fetchAwemeId(url) {
    try {
        const response = await fetch(`http://142.93.30.237/api/douyin/web/get_aweme_id?url=${encodeURIComponent(url)}`);
        const data = await response.json();
        
        if (data.code === 200) {
            return data.data;
        } else {
            throw new Error('获取aweme_id失败');
        }
    } catch (error) {
        throw new Error(`API调用失败: ${error.message}`);
    }
}

async function fetchVideoInfo(awemeId) {
    try {
        const response = await fetch(`http://142.93.30.237/api/douyin/web/fetch_one_video?aweme_id=${awemeId}`);
        const data = await response.json();
        
        if (data.code === 200) {
            return data.data;
        } else {
            throw new Error('获取视频信息失败');
        }
    } catch (error) {
        throw new Error(`API调用失败: ${error.message}`);
    }
}

// 解析按钮点击事件
parseBtn.addEventListener('click', async () => {
    const inputText = urlInput.value.trim();
    
    if (!inputText) {
        showError('请输入抖音分享链接');
        return;
    }
    
    // 提取URL
    const extractedUrl = extractUrl(inputText);
    if (!extractedUrl) {
        showError('未找到有效的HTTP/HTTPS链接');
        return;
    }
    
    showLoading();
    resultSection.style.display = 'none';
    
    try {
        // 第一步：获取aweme_id
        const awemeId = await fetchAwemeId(extractedUrl);
        
        // 第二步：获取视频信息
        const videoData = await fetchVideoInfo(awemeId);
        
        // 显示结果
        displayVideoInfo(videoData);
        
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
});

// 显示视频信息
function displayVideoInfo(videoData) {
    try {
        const awemeDetail = videoData.aweme_detail;
        const video = awemeDetail.video;
        
        // 设置标题（如果有的话）
        videoTitle.textContent = awemeDetail.desc || '无标题';
        
        // 设置封面
        const coverUrl = video.origin_cover.url_list[0];
        coverImage.src = coverUrl;
        coverImage.alt = '视频封面';
        
        // 存储下载链接
        const videoUrl = video.play_addr.url_list[0];
        const coverDownloadUrl = coverUrl;
        
        // 设置下载按钮事件
        downloadVideoBtn.onclick = () => downloadFile(videoUrl, 'video.mp4');
        downloadCoverBtn.onclick = () => downloadFile(coverDownloadUrl, 'cover.jpg');
        
        // 显示结果区域
        resultSection.style.display = 'block';
        resultSection.classList.add('fade-in');
        
    } catch (error) {
        showError('解析视频信息失败，请检查链接是否正确');
    }
}

// 下载文件函数
function downloadFile(url, filename) {
    try {
        // 创建一个临时的a标签来触发下载
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.target = '_blank';
        
        // 添加到DOM，点击，然后移除
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // 显示成功提示
        showSuccessMessage(`开始下载 ${filename}`);
        
    } catch (error) {
        showError('下载失败，请重试');
    }
}

// 显示成功消息
function showSuccessMessage(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    successDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #d4edda;
        color: #155724;
        padding: 15px 20px;
        border-radius: 8px;
        border: 1px solid #c3e6cb;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
        successDiv.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            document.body.removeChild(successDiv);
        }, 300);
    }, 3000);
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// 页面加载完成后的初始化
document.addEventListener('DOMContentLoaded', () => {
    // 如果已经验证过密码，直接显示主界面
    if (isAuthenticated) {
        passwordModal.style.display = 'none';
        mainContent.style.display = 'block';
    }
    
    // 自动聚焦到密码输入框
    passwordInput.focus();
});

// 防止页面刷新后丢失认证状态（可选）
window.addEventListener('beforeunload', () => {
    if (isAuthenticated) {
        sessionStorage.setItem('douyin_downloader_auth', 'true');
    }
});

// 检查sessionStorage中的认证状态
window.addEventListener('load', () => {
    if (sessionStorage.getItem('douyin_downloader_auth') === 'true') {
        isAuthenticated = true;
        passwordModal.style.display = 'none';
        mainContent.style.display = 'block';
        mainContent.classList.add('fade-in');
    }
});
