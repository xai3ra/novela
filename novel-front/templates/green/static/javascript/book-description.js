/**
 * 书籍描述显示功能
 * 为Novela网站实现的简介完整显示功能
 * 移除了所有折叠/展开功能，始终显示完整内容
 */

$(document).ready(function() {
    // 初始化书籍描述区域
    initBookDescription();
});

/**
 * 初始化书籍描述区域
 */
function initBookDescription() {
    // 添加确保显示的CSS
    const descCss = `
        <style>
            /* 确保简介文本完整显示 */
            .intro_txt {
                position: relative !important;
                max-height: none !important; 
                overflow: visible !important;   
                height: auto !important;
                padding-bottom: 10px !important;
            }
            
            .intro_txt p {
                margin: 0 !important;
                line-height: 1.6 !important;
                white-space: normal !important; 
                word-break: break-word !important;  
                overflow-wrap: break-word !important; 
                text-overflow: clip !important;
                display: block !important;
            }
            
            /* 确保简介容器高度自适应内容 */
            .book_info, .channelBookInfo {
                height: auto !important;
                min-height: auto !important;
                overflow: visible !important;
            }
            
            /* 移除渐变效果和隐藏剩余文本的效果 */
            .intro_txt::after {
                display: none !important;
                content: none !important;
            }
            
            /* 隐藏展开/收起按钮 */
            .icon_show, .icon_hide {
                display: none !important;
            }
        </style>
    `;
    
    // 将CSS添加到页面中
    $('head').append(descCss);
    
    // 确保简介容器自适应内容高度
    $('.book_info, .channelBookInfo').css({
        'height': 'auto !important',
        'min-height': 'auto !important',
        'overflow': 'visible !important'
    });
    
    // 移除所有可能影响显示的类和内联样式
    $('.intro_txt').removeClass('collapsed expanded').addClass('full-content');
    
    // 添加额外的内联样式确保内容可见
    $('.intro_txt > p').attr('style', 'white-space: normal !important; word-break: break-word !important; display: block !important;');
    
    // 移除展开/收起按钮
    $('.icon_show, .icon_hide').remove();
    
    // 查找需要监视的简介区域元素
    const introTextElements = document.querySelectorAll('.intro_txt');
    
    // 只有在找到简介元素时才创建MutationObserver
    if (introTextElements.length > 0) {
        // 创建监视器来确保按钮不会被重新添加
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.addedNodes && mutation.addedNodes.length > 0) {
                    for (let i = 0; i < mutation.addedNodes.length; i++) {
                        const node = mutation.addedNodes[i];
                        if (node.classList && (node.classList.contains('icon_show') || node.classList.contains('icon_hide'))) {
                            node.remove();
                        }
                    }
                }
            });
        });
        
        // 只监视每个简介区域，而不是整个body
        introTextElements.forEach(function(introText) {
            observer.observe(introText, { 
                childList: true,
                subtree: false
            });
        });
        
        // 设置在页面离开时断开观察器
        $(window).on('unload', function() {
            observer.disconnect();
        });
    }
} 