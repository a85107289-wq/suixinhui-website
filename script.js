// 等待DOM加载完成
document.addEventListener('DOMContentLoaded', function() {
    // 初始化滚动动画
    initScrollAnimations();

    // 初始化表单处理
    initFormHandler();

    // 初始化页面加载动画
    initPageAnimations();

    // 初始化滚动监听
    initScrollListener();
});

// 滚动到指定屏幕
function scrollToScreen(screenNumber) {
    const screen = document.getElementById(`screen${screenNumber}`);
    if (screen) {
        screen.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// 滚动动画观察器
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // 添加延迟，使元素依次出现
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 100);
            }
        });
    }, observerOptions);

    // 为第二屏添加动画
    const storyScreen = document.getElementById('screen2');
    if (storyScreen) {
        const storyElements = storyScreen.querySelectorAll('.story-intro, .meaning-item, .story-conclusion');
        storyElements.forEach(el => {
            el.classList.add('fade-in-up');
            observer.observe(el);
        });
    }

    // 为第三屏添加动画
    const scenariosScreen = document.getElementById('screen3');
    if (scenariosScreen) {
        const scenarioCards = scenariosScreen.querySelectorAll('.scenario-card');
        scenarioCards.forEach((card, index) => {
            card.classList.add('fade-in-up');
            card.style.transitionDelay = `${index * 150}ms`;
            observer.observe(card);
        });
    }

    // 为第四屏添加动画
    const benefitsScreen = document.getElementById('screen4');
    if (benefitsScreen) {
        const benefitItems = benefitsScreen.querySelectorAll('.benefit-item');
        benefitItems.forEach((item, index) => {
            item.classList.add('fade-in-left');
            item.style.transitionDelay = `${index * 100}ms`;
            observer.observe(item);
        });
    }
}

// 页面加载动画
function initPageAnimations() {
    // 立即显示英雄区元素
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        heroContent.style.opacity = '1';
    }
}

// 滚动监听
function initScrollListener() {
    let lastScrollTop = 0;

    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const screens = document.querySelectorAll('.screen');

        // 为每个屏幕添加滚动进入效果
        screens.forEach(screen => {
            const rect = screen.getBoundingClientRect();
            const isVisible = rect.top < window.innerHeight * 0.7 && rect.bottom > 0;

            if (isVisible && !screen.classList.contains('active')) {
                screen.classList.add('active');
            }
        });

        lastScrollTop = scrollTop;
    });
}

// 表单处理
function initFormHandler() {
    const form = document.getElementById('signupForm');
    const successMessage = document.getElementById('successMessage');

    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // 获取表单数据
        const formData = new FormData(form);
        const data = {
            name: formData.get('name'),
            age: formData.get('age'),
            phone: formData.get('phone'),
            interest: formData.get('interest')
        };

        // 验证表单
        if (!validateForm(data)) {
            return;
        }

        // 显示提交状态
        const submitBtn = form.querySelector('.submit-button');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = '提交中...';

        // 模拟API调用
        setTimeout(() => {
            // 隐藏表单，显示成功消息
            form.style.display = 'none';
            successMessage.classList.add('show');

            // 记录提交的数据（实际项目中应该发送到服务器）
            console.log('表单提交成功:', data);

            // 3秒后重置表单
            setTimeout(() => {
                form.reset();
                form.style.display = 'flex';
                successMessage.classList.remove('show');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }, 5000);
        }, 1500);
    });

    // 输入框焦点效果
    const inputs = form.querySelectorAll('.form-input');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });

        input.addEventListener('blur', function() {
            if (!this.value) {
                this.parentElement.classList.remove('focused');
            }
        });
    });
}

// 表单验证
function validateForm(data) {
    // 验证姓名
    if (!data.name || data.name.trim().length < 2) {
        showNotification('请输入有效的姓名', 'error');
        return false;
    }

    // 验证手机号
    if (!data.phone || !/^1[3-9]\d{9}$/.test(data.phone)) {
        showNotification('请输入有效的手机号', 'error');
        return false;
    }

    // 验证是否选择了感兴趣的场景
    if (!data.interest) {
        showNotification('请选择感兴趣的场景', 'error');
        return false;
    }

    return true;
}

// 显示通知
function showNotification(message, type = 'info') {
    // 移除已存在的通知
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // 创建新通知
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    document.body.appendChild(notification);

    // 3秒后自动消失
    setTimeout(() => {
        notification.style.animation = 'slideUp 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// 平滑滚动支持
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// 节流函数（用于优化滚动事件）
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// 性能优化：延迟加载图片（如果有图片的话）
function lazyLoadImages() {
    const images = document.querySelectorAll('img[data-src]');

    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

// 检测触摸设备
function isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

// 为触摸设备优化
if (isTouchDevice()) {
    document.body.classList.add('touch-device');

    // 增大点击区域
    const clickableElements = document.querySelectorAll('button, .checkbox-item');
    clickableElements.forEach(el => {
        el.style.minHeight = '44px';
        el.style.minWidth = '44px';
    });
}

// 页面可见性变化时暂停/恢复动画
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        // 页面隐藏时暂停动画
        document.body.classList.add('page-hidden');
    } else {
        // 页面显示时恢复动画
        document.body.classList.remove('page-hidden');
    }
});

// 添加屏幕进入动画
const screens = document.querySelectorAll('.screen');
const screenObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('screen-active');
        }
    });
}, { threshold: 0.3 });

screens.forEach(screen => screenObserver.observe(screen));

// 控制台欢迎信息
console.log('%c 随馨荟 · 等你绽放 ', 'background: linear-gradient(90deg, #E8B86D 0%, #5A7D9A 100%); color: white; font-size: 20px; font-weight: bold; padding: 10px 20px; border-radius: 5px;');
console.log('%c 随馨相伴，群英荟萃。期待与你，共赴繁花。', 'color: #5A7D9A; font-size: 14px;');

// 导出全局函数供HTML使用
window.scrollToScreen = scrollToScreen;
