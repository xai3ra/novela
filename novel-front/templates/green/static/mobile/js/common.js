var needLoginPath = ['/user/favorites.html', '/user/comment.html', '/user/feedback.html',
    '/user/feedback_list.html', '/user/read_history.html', '/user/set_name.html',
    '/user/set_password.html', '/user/set_sex.html', '/user/setup.html', '/user/userinfo.html',
    '/pay/index.html', '/author/register.html', '/author/index.html',
    // 添加充值、历史和书架页面的所有可能路径
    '/mobile/user/favorites.html', '/mobile/pay/index.html', '/mobile/user/read_history.html',
    '/mobile/user/bookshelf.html', '/book/bookshelf.html', '/mobile/book/bookshelf.html',
    '/mobile/book/history.html', '/book/history.html', '/pay/recharge.html', '/mobile/pay/recharge.html'];
var isLogin = false;
var url = window.location.search;

// 检测是否为iOS Safari
var isIOSSafari = /iPad|iPhone|iPod/.test(navigator.userAgent) && 
                !window.MSStream && 
                /Safari/i.test(navigator.userAgent) &&
                !/Chrome/i.test(navigator.userAgent);

// 增强的返回按钮处理函数
function enhancedGoBack() {
    if (isIOSSafari) {
        console.log("增强的返回按钮操作");
        // 在返回前保存认证状态
        var token = $.cookie('Authorization');
        if (token) {
            sessionStorage.setItem('Authorization', token);
            sessionStorage.setItem('lastNavBackTime', new Date().getTime());
            sessionStorage.setItem('backFromPage', window.location.pathname);
            
            // 记录页面状态
            localStorage.setItem('isLoggedIn', 'true');
            
            console.log("已保存会话状态用于返回");
        }
        
        // 短暂延迟，确保数据已保存
        setTimeout(function() {
            history.go(-1);
        }, 50);
    } else {
        // 非iOS Safari直接返回
        history.go(-1);
    }
}

// 立即执行的会话恢复函数 - 在页面开始加载时立即执行
(function() {
    if (!isIOSSafari) return; // 仅适用于iOS Safari
    
    console.log("iOS Safari初始化 - 页面加载开始");
    
    // 解析URL参数
    function getParam(name) {
        var results = new RegExp('[\?&]' + name + '=([^&#]*)').exec(window.location.href);
        if (results && results[1]) {
            return decodeURIComponent(results[1]);
        }
        return null;
    }
    
    // 检查URL中的认证标记
    var hasAuthParam = getParam('_auth') === '1';
    
    // 检查是否是10秒内的返回操作
    var lastNavBackTime = sessionStorage.getItem('lastNavBackTime');
    var justReturned = false;
    
    if (lastNavBackTime) {
        var currentTime = new Date().getTime();
        justReturned = (currentTime - parseInt(lastNavBackTime) < 10000);
    }
    
    // 如果是从sessionStorage中恢复令牌（通过URL参数或刚刚返回）
    if (hasAuthParam || justReturned) {
        console.log("检测到返回操作或认证标记，恢复会话状态");
        var sessionToken = sessionStorage.getItem('Authorization');
        
        if (sessionToken) {
            // 在页面加载开始时就恢复Cookie
            document.cookie = "Authorization=" + encodeURIComponent(sessionToken) + 
                "; path=/; domain=" + window.location.hostname + 
                (window.location.protocol === 'https:' ? "; secure" : "") + 
                (window.location.protocol === 'https:' ? "; samesite=None" : "; samesite=Lax");
            
            // 设置全局请求头
            if (window.$ && $.ajaxSetup) {
                $.ajaxSetup({
                    headers: {
                        'Authorization': sessionToken
                    }
                });
            }
            
            console.log("会话令牌已恢复到Cookie");
            
            // 如果是通过返回操作恢复的，清除返回标记
            if (justReturned) {
                sessionStorage.removeItem('lastNavBackTime');
                sessionStorage.removeItem('backFromPage');
            }
        }
    }
    
    // 对需要登录的页面强制检查登录状态
    var currentPath = window.location.pathname;
    var needsLogin = false;
    
    for (var i = 0; i < needLoginPath.length; i++) {
        if (currentPath.indexOf(needLoginPath[i]) !== -1) {
            needsLogin = true;
            break;
        }
    }
    
    if (needsLogin) {
        console.log("当前页面需要登录");
        
        // 获取所有可能的令牌
        var cookieMatch = document.cookie.match(/Authorization=([^;]+)/);
        var cookieToken = cookieMatch ? decodeURIComponent(cookieMatch[1]) : null;
        var sessionToken = sessionStorage.getItem('Authorization');
        var isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        
        // 如果sessionStorage有令牌但Cookie没有，恢复Cookie
        if ((!cookieToken || cookieToken === "null") && sessionToken) {
            document.cookie = "Authorization=" + encodeURIComponent(sessionToken) + 
                "; path=/; domain=" + window.location.hostname + 
                (window.location.protocol === 'https:' ? "; secure" : "") + 
                (window.location.protocol === 'https:' ? "; samesite=None" : "; samesite=Lax");
                
            console.log("从sessionStorage恢复Cookie令牌");
        }
        
        // 无法恢复令牌时重定向到登录页面
        if (!cookieToken && !sessionToken && isLoggedIn) {
            console.log("无法恢复令牌，重定向到登录页面");
            localStorage.setItem('redirectAfterLogin', window.location.href);
            window.location.href = '/user/login.html?originUrl=' + encodeURIComponent(window.location.href);
        }
    }
})();

//key(需要检索的键）
function getSearchString(key) {
    var str = url;
    str = str.substring(1, str.length); // 获取URL中?之后的字符（去掉第一位的问号）
    // 以&分隔字符串，获得类似name=xiaoli这样的元素数组
    var arr = str.split("&");

    for (var i = 0; i < arr.length; i++) {
        var tmp_arr = arr[i].split("=");
        if (tmp_arr[0] == key) {
            return decodeURIComponent(tmp_arr[1]);
        }
    }
    return undefined;
}

var keyword = getSearchString("k");
if (keyword != undefined) {
    $("#searchKey").val(keyword);
    $("#workDirection").remove();
    $("#idGirl").remove();
}

function searchByK(k) {
    if (!k) {
        window.location.href = '/book/bookclass.html?k=' + encodeURIComponent(document.getElementById("searchKey").value)
    } else {
        window.location.href = '/book/bookclass.html?k=' + encodeURIComponent(k)
    }
}

$("#searchKey").keypress(function (even) {
    if (even.which == 13) {
        even.stopPropagation();
        //enter键按下
        searchByK();
    }
});
Array.prototype.indexOf = function (val) {
    for (var i = 0; i < this.length; i++) {
        if (this[i] == val) return i;
    }
    return -1;
};

jQuery.cookie = function (name, value, options) {
    if (typeof value != 'undefined') {
        options = options || {};
        if (value === null) {
            value = '';
            options.expires = -1;
        }
        var expires = '';
        if (options.expires && (typeof options.expires == 'number' || options.expires.toUTCString)) {
            var date;
            if (typeof options.expires == 'number') {
                date = new Date();
                date.setTime(date.getTime() + (options.expires * 24 * 60 * 60 * 1000));
            } else {
                date = options.expires;
            }
            expires = '; expires=' + date.toUTCString();
        }
        var path = options.path ? '; path=' + options.path : '';
        var domain = options.domain ? '; domain=' + options.domain : '';
        var secure = options.secure ? '; secure' : '';
        document.cookie = [name, '=', encodeURIComponent(value), expires, path, domain, secure].join('');
    } else {
        var cookieValue = null;
        if (document.cookie && document.cookie != '') {
            var cookies = document.cookie.split(';');
            for (var i = 0; i < cookies.length; i++) {
                var cookie = jQuery.trim(cookies[i]);
                if (cookie.substring(0, name.length + 1) == (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }
};

Array.prototype.indexOf = function (val) {
    for (var i = 0; i < this.length; i++) {
        if (this[i] == val) return i;
    }
    return -1;
};

Array.prototype.remove = function (val) {
    var index = this.indexOf(val);
    if (index > -1) {
        this.splice(index, 1);
    }
};

// 添加iOS Safari认证辅助函数 - 移到这里以便更早执行
function checkIOSSafariAuth() {
    if (isIOSSafari) {
        console.log("iOS Safari检测 - 检查登录状态", window.location.pathname);
        // 如果是iOS Safari，检查Cookie和sessionStorage
        var cookieToken = $.cookie('Authorization');
        var sessionToken = sessionStorage.getItem('Authorization');
        var localLogin = localStorage.getItem('isLoggedIn');
        
        // 防止在个人中心和主页之间快速导航导致的令牌丢失
        var isPersistentPage = window.location.pathname === "/" || 
                              window.location.pathname.indexOf("/user/userinfo.html") !== -1;
                              
        // 记录当前页面的令牌状态（用于调试）
        if (isPersistentPage) {
            console.log("重要页面令牌状态:", {
                path: window.location.pathname,
                cookieToken: !!cookieToken,
                sessionToken: !!sessionToken,
                localLogin: localLogin
            });
        }
        
        // 如果Cookie丢失但sessionStorage还存在token
        if ((!cookieToken || cookieToken === "null") && sessionToken) {
            console.log("iOS Safari: 从sessionStorage恢复token", {
                cookieToken: cookieToken,
                sessionToken: sessionToken.substring(0, 10) + "...", // 只记录令牌的一部分
                path: window.location.pathname
            });
            
            // 恢复Cookie
            const protocol = window.location.protocol;
            $.cookie('Authorization', sessionToken, {
                path: '/',
                secure: protocol === 'https:',
                sameSite: protocol === 'https:' ? 'None' : 'Lax',
                domain: window.location.hostname
            });
            
            // 设置全局请求头
            $.ajaxSetup({
                headers: {
                    'Authorization': sessionToken
                }
            });
            
            // 设置一个标记，表示刚刚恢复了令牌
            sessionStorage.setItem('tokenJustRestored', Date.now());
            
            return sessionToken;
        }
        
        // 检查当前页面是否需要登录
        var currentPath = window.location.pathname;
        var needsLogin = false;
        
        for (var i = 0; i < needLoginPath.length; i++) {
            if (currentPath.indexOf(needLoginPath[i]) !== -1) {
                needsLogin = true;
                break;
            }
        }
        
        // 检查是否该页面需要登录
        if (needsLogin && !cookieToken && !sessionToken && localLogin === 'true') {
            console.log("iOS Safari: 登录状态丢失，重定向到登录页面");
            
            // 在重定向前，尝试从localStorage中恢复更多信息
            var userInfoCache = localStorage.getItem('userInfoCache');
            if (userInfoCache) {
                try {
                    var userInfo = JSON.parse(userInfoCache);
                    // 检查缓存是否足够新（10分钟内）
                    if (Date.now() - userInfo.timestamp < 10 * 60 * 1000) {
                        console.log("缓存数据较新，尝试直接恢复会话");
                        // 给服务器发送refreshToken请求
                        $.ajax({
                            type: "POST",
                            url: "/user/refreshToken",
                            async: false, // 同步请求，等待结果
                            success: function(data) {
                                if (data.code === 200 && data.data && data.data.token) {
                                    console.log("成功通过refreshToken恢复会话");
                                    var newToken = data.data.token;
                                    
                                    // 更新Cookie和sessionStorage
                                    $.cookie('Authorization', newToken, {
                                        path: '/',
                                        secure: window.location.protocol === 'https:',
                                        sameSite: window.location.protocol === 'https:' ? 'None' : 'Lax',
                                        domain: window.location.hostname
                                    });
                                    
                                    sessionStorage.setItem('Authorization', newToken);
                                    
                                    // 刷新页面以应用新令牌
                                    location.reload();
                                    return true;
                                }
                            }
                        });
                    }
                } catch (e) {
                    console.error("解析缓存用户信息失败", e);
                }
            }
            
            // 如果确实需要登录但token已完全丢失，重定向到登录页
            window.location.href = '/user/login.html?originUrl=' + encodeURIComponent(window.location.href);
            return false;
        }
    }
    return false;
}

// 立即执行认证检查 - 不要等到document ready
var restoredToken = checkIOSSafariAuth();

var token = restoredToken || $.cookie('Authorization');
if (!token) {
    if (needLoginPath.indexOf(window.location.pathname) != -1) {
        location.href = '/user/login.html?originUrl=' + encodeURIComponent(location.href);
    }
} else {
    // 检测是否为iOS Safari
    const isIOSSafari = /iPad|iPhone|iPod/.test(navigator.userAgent) && 
                      !window.MSStream && 
                      /Safari/i.test(navigator.userAgent) &&
                      !/Chrome/i.test(navigator.userAgent);
    
    // 记录到控制台用于调试
    console.log("设备检测:", {
        userAgent: navigator.userAgent,
        isIOSSafari: isIOSSafari,
        path: window.location.pathname
    });
    
    // 设置全局请求头，确保后续所有请求都带有Authorization
    $.ajaxSetup({
        headers: {
            'Authorization': token
        }
    });
    
    // 刷新token
    $.ajax({
        type: "POST",
        url: "/user/refreshToken",
        headers: {
            'Authorization': token
        },
        data: {},
        dataType: "json",
        success: function (data) {
            if (data.code == 200) {
                isLogin = true;
                var newToken = data.data.token;
                const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
                const protocol = window.location.protocol;
                
                // 修复Cookie设置，确保HTTPS时始终启用Secure，特别是对iOS Safari
                if (localStorage.getItem("autoLogin") == 1) {
                    $.cookie('Authorization', newToken, {
                        expires: 7,
                        path: '/',
                        secure: protocol === 'https:', // 确保HTTPS时始终启用Secure
                        sameSite: isMobile ? (protocol === 'https:' ? 'None' : 'Lax') : 'Lax',
                        domain: window.location.hostname
                    });
                } else {
                    $.cookie('Authorization', newToken, {
                        path: '/',
                        secure: protocol === 'https:', // 确保HTTPS时始终启用Secure
                        sameSite: isMobile ? (protocol === 'https:' ? 'None' : 'Lax') : 'Lax',
                        domain: window.location.hostname
                    });
                }
                
                // iOS Safari特殊处理：同时保存到sessionStorage作为备份
                if (isIOSSafari) {
                    sessionStorage.setItem('Authorization', newToken);
                    // 每次页面加载时检查登录状态，使iOS Safari更可靠
                    sessionStorage.setItem('lastLoginCheck', new Date().getTime());
                    localStorage.setItem('isLoggedIn', 'true');
                }
                
                // 更新全局请求头
                $.ajaxSetup({
                    headers: {
                        'Authorization': newToken
                    }
                });
                
                if ("/user/login.html" == window.location.pathname) {
                    var orginUrl = getSearchString("originUrl");
                    window.location.href = orginUrl == undefined || orginUrl.isBlank() ? "/" : orginUrl;
                    return;
                }
            } else {
                $.cookie('Authorization', null, {path: '/'});
                sessionStorage.removeItem('Authorization');
                localStorage.removeItem('isLoggedIn');
                if (needLoginPath.indexOf(window.location.pathname) != -1) {
                    location.href = '/user/login.html?originUrl=' + encodeURIComponent(location.href);
                }
            }
        },
        error: function () {
            $.cookie('Authorization', null, {path: '/'});
            sessionStorage.removeItem('Authorization');
            localStorage.removeItem('isLoggedIn');
            if (needLoginPath.indexOf(window.location.pathname) != -1) {
                location.href = '/user/login.html?originUrl=' + encodeURIComponent(location.href);
            }
        }
    });
}

// 在DOM加载完成后执行
$(document).ready(function() {
    // 在iOS Safari中处理页面导航问题
    handleIOSSafariNavigation();
    
    // 对所有链接添加点击拦截（不只是需要登录的页面）
    $("a").click(function(e) {
        var href = $(this).attr("href");
        if (!href || href.startsWith("#") || href.startsWith("javascript:")) {
            return true; // 不处理空链接、锚点或JavaScript链接
        }
        
        // 检查是否是iOS Safari
        if (/iPad|iPhone|iPod/.test(navigator.userAgent) && 
            !window.MSStream && 
            /Safari/i.test(navigator.userAgent) &&
            !/Chrome/i.test(navigator.userAgent)) {
            
            // 特殊处理个人中心和主页之间的导航
            var isImportantNavigation = 
                (href === "/" || href.indexOf("/user/userinfo.html") !== -1) && 
                (window.location.pathname === "/" || window.location.pathname.indexOf("/user/userinfo.html") !== -1);
                
            if (isImportantNavigation) {
                console.log("个人中心-主页之间的特殊导航");
                
                // 获取认证令牌 - 尝试多个来源以提高可靠性
                var token = $.cookie('Authorization') || 
                           sessionStorage.getItem('Authorization');
                           
                if (token) {
                    // 在导航前同步刷新令牌状态
                    sessionStorage.setItem('Authorization', token);
                    localStorage.setItem('isLoggedIn', 'true');
                    localStorage.setItem('lastImportantNavigation', Date.now());
                    
                    // 设置全局请求头
                    $.ajaxSetup({
                        headers: {
                            'Authorization': token
                        }
                    });
                    
                    // 记录用户最近成功导航状态
                    try {
                        var userInfoCache = localStorage.getItem('userInfoCache');
                        if (userInfoCache) {
                            var userInfo = JSON.parse(userInfoCache);
                            userInfo.timestamp = Date.now();
                            localStorage.setItem('userInfoCache', JSON.stringify(userInfo));
                        }
                    } catch (e) {
                        console.error("更新userInfoCache失败", e);
                    }
                }
            }
            
            e.preventDefault(); // 阻止默认导航
            console.log("iOS Safari链接拦截:", href);
            
            // 获取认证令牌
            var token = $.cookie('Authorization') || sessionStorage.getItem('Authorization');
            var isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
            
            // 检查是否需要登录的页面
            var needsLogin = needLoginPath.some(path => href.indexOf(path) !== -1);
            
            if (needsLogin && !token) {
                // 如果需要登录但没有令牌，跳转到登录页面
                console.log("需要登录但缺少令牌，重定向到登录页");
                window.location.href = '/user/login.html?originUrl=' + encodeURIComponent(href);
                return false;
            }
            
            // 添加时间戳参数防止缓存，并添加登录状态参数
            var separator = href.indexOf('?') !== -1 ? '&' : '?';
            var newUrl = href + separator + '_t=' + new Date().getTime();
            
            if (token) {
                // 将令牌的哈希值作为URL参数传递（不包含实际令牌，仅用作状态指示）
                newUrl += '&_auth=1';
                
                // 在跳转前确保sessionStorage中有令牌备份
                sessionStorage.setItem('Authorization', token);
                localStorage.setItem('isLoggedIn', 'true');
                
                // 记录授权的页面
                try {
                    var authorizedPages = JSON.parse(localStorage.getItem('authorizedPages') || '[]');
                    if (authorizedPages.indexOf(href) === -1) {
                        authorizedPages.push(href);
                        localStorage.setItem('authorizedPages', JSON.stringify(authorizedPages));
                    }
                } catch (e) {}
            }
            
            console.log("重定向到:", newUrl);
            window.location.href = newUrl;
            return false;
        }
    });
    
    // 处理表单提交
    $("form").on("submit", function(e) {
        // 检查是否是iOS Safari
        if (/iPad|iPhone|iPod/.test(navigator.userAgent) && 
            !window.MSStream && 
            /Safari/i.test(navigator.userAgent) &&
            !/Chrome/i.test(navigator.userAgent)) {
            
            var action = $(this).attr("action");
            if (action && needLoginPath.some(path => action.indexOf(path) !== -1)) {
                var token = $.cookie('Authorization') || sessionStorage.getItem('Authorization');
                if (!token) {
                    e.preventDefault();
                    window.location.href = '/user/login.html?originUrl=' + encodeURIComponent(window.location.href);
                    return false;
                }
            }
        }
    });
    
    // 仅在iOS Safari中设置定期令牌刷新
    if (/iPad|iPhone|iPod/.test(navigator.userAgent) && 
        !window.MSStream && 
        /Safari/i.test(navigator.userAgent) &&
        !/Chrome/i.test(navigator.userAgent)) {
        
        // 定期刷新令牌 - 每5分钟刷新一次
        setInterval(function() {
            var token = $.cookie('Authorization') || sessionStorage.getItem('Authorization');
            if (token) {
                console.log("定期刷新令牌...");
                
                // 保存当前token到sessionStorage（在刷新失败时作为备份）
                sessionStorage.setItem('Authorization', token);
                
                // 发送刷新请求
                $.ajax({
                    type: "POST",
                    url: "/user/refreshToken",
                    headers: {
                        'Authorization': token
                    },
                    data: {},
                    dataType: "json",
                    success: function(data) {
                        if (data.code == 200) {
                            console.log("令牌刷新成功");
                            var newToken = data.data.token;
                            
                            // 更新各种存储
                            const protocol = window.location.protocol;
                            
                            // 更新Cookie
                            $.cookie('Authorization', newToken, {
                                path: '/',
                                secure: protocol === 'https:',
                                sameSite: protocol === 'https:' ? 'None' : 'Lax',
                                domain: window.location.hostname
                            });
                            
                            // 更新sessionStorage
                            sessionStorage.setItem('Authorization', newToken);
                            
                            // 更新AJAX请求头
                            $.ajaxSetup({
                                headers: {
                                    'Authorization': newToken
                                }
                            });
                        } else {
                            console.log("令牌刷新失败", data);
                        }
                    },
                    error: function() {
                        console.log("令牌刷新请求失败");
                    }
                });
            }
        }, 5 * 60 * 1000); // 5分钟
    }
    
    // 在iOS Safari中初始化增强返回按钮的处理
    initEnhancedBackButtons();

    // 绑定个人中心按钮点击事件
    $(document).on('click', '.icon-user, [data-nav="user"]', function(e) {
        e.preventDefault();
        debouncedCheckUserCenterAccess();
    });

    // 检查URL中的授权参数
    checkUrlAuthParams();
});

// 新增函数：初始化增强返回按钮
function initEnhancedBackButtons() {
    if (isIOSSafari) {
        console.log("正在初始化iOS Safari的增强返回按钮...");
        
        // 寻找所有使用history.go(-1)或history.back()的返回按钮
        var backButtons = $('a[href="javascript:history.go(-1)"], a[href="javascript:history.back()"]');
        
        if (backButtons.length > 0) {
            // 对每个按钮添加事件处理
            backButtons.each(function() {
                $(this).removeAttr('href');
                $(this).on('click', function(e) {
                    e.preventDefault();
                    enhancedGoBack();
                    return false;
                });
            });
            
            console.log("成功初始化了" + backButtons.length + "个增强返回按钮");
        } else {
            console.log("没有找到需要增强的返回按钮");
            
            // 延迟尝试查找动态加载的返回按钮
            setTimeout(function() {
                var delayedButtons = $('a[href="javascript:history.go(-1)"], a[href="javascript:history.back()"]');
                if (delayedButtons.length > 0) {
                    delayedButtons.each(function() {
                        $(this).removeAttr('href');
                        $(this).on('click', function(e) {
                            e.preventDefault();
                            enhancedGoBack();
                            return false;
                        });
                    });
                    console.log("延迟加载：成功初始化了" + delayedButtons.length + "个增强返回按钮");
                }
            }, 1000);
        }
    }
}

/**
 * 检查URL中的授权参数并处理
 */
function checkUrlAuthParams() {
    console.log('[页面加载] 检查URL授权参数...');
    
    // 获取当前URL中的参数
    var urlParams = new URLSearchParams(window.location.search);
    var hasAuthParam = urlParams.has('_auth');
    var timestamp = urlParams.get('_t');
    
    // 检查存储的认证信息
    var storedToken = sessionStorage.getItem('Authorization');
    var currentToken = $.cookie('Authorization');
    
    // 是否当前页面为主页或个人中心
    var isHomepage = window.location.pathname === '/' || window.location.pathname === '/index.html';
    var isPersonalCenter = window.location.pathname.indexOf('/user/userinfo.html') !== -1;
    
    console.log('[页面加载] 当前页面: ' + (isHomepage ? '主页' : (isPersonalCenter ? '个人中心' : '其他页面')));
    
    // 如果URL中带有授权参数或是重要页面加载
    if (hasAuthParam || isHomepage || isPersonalCenter) {
        // 如果存在会话存储令牌，但cookie中不存在或不一致，恢复令牌
        if (storedToken && (!currentToken || storedToken !== currentToken)) {
            console.log('[页面加载] 从会话存储恢复认证令牌');
            $.cookie('Authorization', storedToken, { path: '/' });
        }
        
        // 在个人中心页面，确保认证状态完整
        if (isPersonalCenter) {
            if (!currentToken && !storedToken) {
                console.log('[页面加载] 访问个人中心但无认证令牌，重定向到登录');
                window.location.href = loginPath + '?back=/user/userinfo.html';
                return;
            }
        }
        
        // 清理导航状态标记
        sessionStorage.removeItem('lastPersonalCenterAttempt');
        
        // 清理URL中的认证参数，不刷新页面
        if (hasAuthParam) {
            cleanUrlParams(['_auth', '_t']);
        }
    }
    
    console.log('[页面加载] URL认证参数检查完成');
}

/**
 * 清理URL中指定的参数，不刷新页面
 * @param {Array} paramsToRemove 要移除的参数名数组
 */
function cleanUrlParams(paramsToRemove) {
    var url = new URL(window.location.href);
    var params = new URLSearchParams(url.search);
    
    // 移除指定参数
    paramsToRemove.forEach(function(param) {
        params.delete(param);
    });
    
    // 构建新URL
    var newUrl = url.pathname;
    if (params.toString()) {
        newUrl += '?' + params.toString();
    }
    
    // 替换历史记录而不刷新页面
    window.history.replaceState({}, document.title, newUrl);
    console.log('[URL清理] 已移除认证参数');
}

// 添加专门用于iOS Safari的页面导航辅助函数
function handleIOSSafariNavigation() {
    // 仅在iOS Safari中执行
    if (!(/iPad|iPhone|iPod/.test(navigator.userAgent) && 
        !window.MSStream && 
        /Safari/i.test(navigator.userAgent) &&
        !/Chrome/i.test(navigator.userAgent))) {
        return;
    }
    
    console.log("iOS Safari页面导航处理 - 当前路径:", window.location.pathname);
    
    // 检查是否是重要页面（主页或个人中心）
    var isImportantPage = window.location.pathname === "/" || 
                          window.location.pathname.indexOf("/user/userinfo.html") !== -1;
    
    // 对重要页面进行更彻底的会话检查
    if (isImportantPage) {
        console.log("重要页面会话检查");
        
        // 检查最近是否有从重要页面间的导航
        var lastNavigation = localStorage.getItem('lastImportantNavigation');
        var isRecentNavigation = lastNavigation && (Date.now() - parseInt(lastNavigation) < 30000); // 30秒内
        
        if (isRecentNavigation) {
            console.log("检测到重要页面间的最近导航");
            // 特别关注从sessionStorage恢复会话
            var sessionToken = sessionStorage.getItem('Authorization');
            var cookieToken = $.cookie('Authorization');
            
            if (sessionToken && (!cookieToken || cookieToken === "null")) {
                console.log("从sessionStorage恢复重要页面会话令牌");
                $.cookie('Authorization', sessionToken, {
                    path: '/',
                    secure: window.location.protocol === 'https:',
                    sameSite: window.location.protocol === 'https:' ? 'None' : 'Lax',
                    domain: window.location.hostname
                });
                
                // 更新AJAX请求头
                $.ajaxSetup({
                    headers: {
                        'Authorization': sessionToken
                    }
                });
            }
        }
    }
    
    // 首先检查URL参数中的授权状态
    var restoredFromUrl = checkUrlAuthParams();
    
    // 检查当前页面是否需要登录
    if (needLoginPath.some(path => window.location.pathname.indexOf(path) !== -1)) {
        // 从sessionStorage或localStorage尝试恢复令牌
        var token = $.cookie('Authorization') || sessionStorage.getItem('Authorization');
        var isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        
        console.log("页面需要登录 - 状态检查:", {
            token: !!token,
            isLoggedIn: isLoggedIn,
            path: window.location.pathname,
            restoredFromUrl: restoredFromUrl
        });
        
        if (!token && isLoggedIn) {
            // 尝试从localStorage恢复授权状态
            var authorizedPages = JSON.parse(localStorage.getItem('authorizedPages') || '[]');
            var isAuthorized = authorizedPages.some(page => window.location.pathname.indexOf(page) !== -1);
            
            // 尝试使用refreshToken API恢复会话
            var userInfoCache = localStorage.getItem('userInfoCache');
            if (userInfoCache) {
                try {
                    var userInfo = JSON.parse(userInfoCache);
                    // 缓存不超过10分钟，尝试直接恢复
                    if (Date.now() - userInfo.timestamp < 10 * 60 * 1000) {
                        $.ajax({
                            type: "POST",
                            url: "/user/refreshToken",
                            async: false, // 同步请求
                            success: function(data) {
                                if (data.code === 200 && data.data && data.data.token) {
                                    console.log("成功恢复会话令牌");
                                    var newToken = data.data.token;
                                    
                                    // 更新令牌
                                    $.cookie('Authorization', newToken, {
                                        path: '/',
                                        secure: window.location.protocol === 'https:',
                                        sameSite: window.location.protocol === 'https:' ? 'None' : 'Lax',
                                        domain: window.location.hostname
                                    });
                                    
                                    sessionStorage.setItem('Authorization', newToken);
                                    localStorage.setItem('isLoggedIn', 'true');
                                    
                                    // 避免无限循环
                                    if (window.location.search.indexOf('_auth=1') === -1) {
                                        // 刷新页面使用新令牌
                                        window.location.reload();
                                    }
                                    
                                    isAuthorized = true;
                                    token = newToken;
                                }
                            }
                        });
                    }
                } catch (e) {
                    console.error("解析缓存用户信息失败", e);
                }
            }
            
            if (!isAuthorized && !restoredFromUrl && !token) {
                console.log("登录状态丢失且页面未授权，跳转到登录页");
                // 保存当前URL以便登录后返回
                window.location.href = '/user/login.html?originUrl=' + encodeURIComponent(window.location.href);
                return;
            }
        }
        
        // 设置全局请求头
        if (token) {
            $.ajaxSetup({
                headers: {
                    'Authorization': token
                }
            });
        }
    }
}

function logout() {
    $.cookie('Authorization', null, {path: '/'});
    localStorage.removeItem('userInfo');
    localStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('Authorization');
    location.reload();
}

function readHistory() {

    var books = localStorage.getItem("historyBooks");
    var bookIds = "-1929";
    if (books) {
        bookIds = JSON.parse(localStorage.getItem("historyBooks")).join(",");
    }
    window.location.href = "/book/search?historyBookIds=" + bookIds;
};


function getQueryVariable(variable) {
    var query = window.location.search.substring(1);
    var vars = query.split("&");
    for (var i = 0; i < vars.length; i++) {
        var pair = vars[i].split("=");
        if (pair[0] == variable) {
            return pair[1];
        }
    }
    return (false);
}

String.prototype.isPhone = function () {
    // 支持国际手机号码格式: +国家代码 号码
    var intlFormat = /^\+\d{1,4}\s\d{6,15}$/;
    if (intlFormat.test(this)) {
        return true;
    }
    
    // 兼容原有中国手机号格式
    var strTemp = /^1[3|4|5|6|7|8|9][0-9]{9}$/;
    if (strTemp.test(this)) {
        return true;
    }
    return false;
};

String.prototype.isBlank = function () {
    if (this == null || $.trim(this) == "") {
        return true;
    }
    return false;
};
String.prototype.isNickName = function () {
    var strTemp = /^[\u4E00-\u9FA5A-Za-z0-9_]+$/;
    if (strTemp.test(this)) {
        return true;
    }
    return false;
};

/**
 * 防抖函数
 * 防止函数在短时间内被多次触发
 * @param {Function} func 要执行的函数
 * @param {Number} wait 等待时间(毫秒)
 * @returns {Function} 防抖处理后的函数
 */
function debounce(func, wait) {
    var timeout;
    return function() {
        var context = this;
        var args = arguments;
        
        // 清除之前的定时器
        clearTimeout(timeout);
        
        // 设置新的定时器
        timeout = setTimeout(function() {
            func.apply(context, args);
        }, wait);
    };
}

/**
 * 处理个人中心导航
 * 增强的个人中心导航函数，包含认证检查和状态保存
 */
function handlePersonalCenterNavigation() {
    console.log('[导航] 点击个人中心按钮');
    
    // 记录导航尝试时间戳
    var timestamp = new Date().getTime();
    sessionStorage.setItem('lastPersonalCenterAttempt', timestamp);
    
    // 获取当前授权令牌
    var token = $.cookie('Authorization');
    
    // 如果有令牌，保存到会话存储以备导航恢复使用
    if (token) {
        console.log('[导航] 保存当前认证状态');
        sessionStorage.setItem('Authorization', token);
        
        // 构建目标URL，添加认证参数
        var targetUrl = '/user/userinfo.html?_auth=1&_t=' + timestamp;
        console.log('[导航] 导航至个人中心: ' + targetUrl);
        window.location.href = targetUrl;
    } else {
        // 无令牌，需要先登录
        console.log('[导航] 未登录，重定向到登录页面');
        window.location.href = loginPath + '?back=/user/userinfo.html';
    }
}

// 创建防抖版本的个人中心导航函数
var debouncedPersonalCenterNavigation = debounce(handlePersonalCenterNavigation, 500);

// 检查用户中心访问权限
function checkUserCenterAccess() {
    console.log('[权限] 检查个人中心访问权限...');
    
    var currentToken = $.cookie('Authorization');
    
    // 先尝试从会话存储恢复令牌（适用于iOS Safari导航后令牌丢失的场景）
    if (!currentToken) {
        var sessionToken = sessionStorage.getItem('Authorization');
        if (sessionToken) {
            console.log('[权限] 尝试从会话存储恢复令牌...');
            
            // 恢复令牌到cookie
            $.cookie('Authorization', sessionToken, {
                path: '/',
                domain: window.location.hostname,
                secure: window.location.protocol === 'https:',
                sameSite: window.location.protocol === 'https:' ? 'None' : 'Lax'
            });
            
            // 更新全局请求头
            $.ajaxSetup({
                headers: {
                    'Authorization': sessionToken
                }
            });
            
            // 更新当前令牌变量
            currentToken = sessionToken;
        }
    }
    
    // 使用恢复后的令牌状态继续处理导航
    handlePersonalCenterNavigation();
}

// 创建防抖版本的函数，防止快速重复点击
var debouncedCheckUserCenterAccess = debounce(checkUserCenterAccess, 300);

// 在文档加载完成后设置事件监听
$(document).ready(function() {
    // ... existing code ...
    
    // 检查URL中的授权参数
    checkUrlAuthParams();
    
    // 绑定个人中心图标点击事件
    $('.header-user-center, .footer-user').on('click', function(e) {
        e.preventDefault();
        debouncedPersonalCenterNavigation();
    });
});


