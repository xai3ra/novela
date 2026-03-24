var needLoginPath = ['/user/favorites.html', '/user/comment.html', '/user/feedback.html',
    '/user/feedback_list.html', '/user/read_history.html', '/user/set_name.html',
    '/user/set_password.html', '/user/set_sex.html', '/user/setup.html', '/user/userinfo.html',
    "/pay/index.html," +
    "/author/register.html", "/author/index.html"];
var isLogin = false;
var url = window.location.search;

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


// 设置全局变量默认值
var isLogin = false;

var token = $.cookie('Authorization');
if (!token) {
    if (needLoginPath.indexOf(window.location.pathname) != -1) {
        location.href = '/user/login.html?originUrl=' + encodeURIComponent(location.href);
    }

    $(".user_link").html("<i class=\"line mr20\">|</i><a href=\"/user/login.html\"  class=\"mr15\">Login</a><a href=\"/user/register.html\" >Register</a>");
    
    // 确保设置isLogin为false
    isLogin = false;
    console.log("未检测到登录token，isLogin = false");
} else {
    $.ajax({
        type: "POST",
        url: "/user/refreshToken",
        data: {},
        dataType: "json",
        success: function (data) {
            if (data.code == 200) {
                $(".user_link").html("<i class=\"line mr20\">|</i>" +
                    "<a href=\"/user/userinfo.html\"  class=\"mr15\">" + data.data.nickName + "</a>" +
                    "<a href=\"#\" class=\"logoutBtn\" >Logout</a>");
                ;
                if ("/user/login.html" == window.location.pathname) {
                    var orginUrl = getSearchString("originUrl");
                    window.location.href = orginUrl == undefined || orginUrl.isBlank() ? "/" : orginUrl;
                    return;
                }
                
                // 设置登录状态为true
                isLogin = true;
                console.log("刷新token成功，isLogin = true");
                
                // 触发一个自定义事件，通知其他脚本登录状态已更新
                $(document).trigger('loginStatusUpdated', [true]);
                
                if (localStorage.getItem("autoLogin") == 1) {
                    $.cookie('Authorization', data.data.token, {expires: 7, path: '/'});
                } else {
                    $.cookie('Authorization', data.data.token, {path: '/'});
                }
            } else {
                if (needLoginPath.indexOf(window.location.pathname) != -1) {
                    location.href = '/user/login.html';
                }
                $(".user_link").html("<i class=\"line mr20\">|</i><a href=\"/user/login.html\"  class=\"mr15\">Login</a><a href=\"/user/register.html\" >Registrar</a>");
                
                // 设置登录状态为false
                isLogin = false;
                console.log("刷新token失败，isLogin = false");
                
                // 触发一个自定义事件，通知其他脚本登录状态已更新
                $(document).trigger('loginStatusUpdated', [false]);
            }
        },
        error: function () {
            layer.alert('¡Error de red!');
            
            // 设置登录状态为false
            isLogin = false;
            console.log("刷新token请求失败，isLogin = false");
            
            // 触发一个自定义事件，通知其他脚本登录状态已更新
            $(document).trigger('loginStatusUpdated', [false]);
        }

    });
}


String.prototype.isPhone = function () {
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


function logout() {
    $.cookie('Authorization', null, {path: '/'});
    location.reload();
}


function isImg(str) {
    if (!str) return false;
    str = str.toLowerCase();
    var validExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
    return validExtensions.indexOf(str) !== -1;
}


//校验图片上传
function checkPicUpload(file) {
    // 检查文件扩展名
    var fileName = file.value;
    if (!fileName) {
        layer.alert('Por favor seleccione un archivo');
        return false;
    }
    
    var extension = fileName.substr(fileName.lastIndexOf(".")).toLowerCase();
    if (!isImg(extension)) {
        layer.alert('¡Solo se pueden cargar archivos en formato de imagen!');
        return false;
    }
    
    // 检查文件大小
    var fileSize = 0;
    if (file.files && file.files[0]) {
        fileSize = file.files[0].size / 1024; // 转换为KB
    } else {
        // 对于不支持FileReader API的浏览器，我们无法检查文件大小
        // 但现代浏览器都支持，所以这种情况很少见
        console.warn('Este navegador no admite la verificación del tamaño del archivo');
        return true;
    }
    
    // 限制文件大小为1MB
    if (fileSize > 1024) {
        layer.alert('¡El tamaño de la imagen no puede exceder 1M!');
        return false;
    }
    
    return true;
}

// 添加退出处理函数
$(document).ready(function() {
    // 绑定所有退出按钮的点击事件
    $(document).on('click', '.logoutBtn', function(e) {
        e.preventDefault();
        // 发送退出请求到服务器
        $.ajax({
            url: '/user/logout',
            type: 'POST',
            headers: {
                'Authorization': $.cookie('Authorization')
            },
            success: function(response) {
                handleLogout();
            },
            error: function() {
                // 即使请求失败也清除本地登录状态
                handleLogout();
            }
        });
    });
});

// 处理退出登录的函数
function handleLogout() {
    try {
        // 1. 清除 cookie
        $.cookie('Authorization', '', {
            path: '/',
            expires: -1,
            domain: window.location.hostname
        });
        
        // 2. 清除 localStorage
        localStorage.removeItem('userInfo');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('autoLogin');
        
        // 3. 清除请求头
        $.ajaxSetup({
            headers: {
                'Authorization': null
            }
        });

        // 4. 显示退出成功消息
        if (typeof layer !== 'undefined') {
            layer.msg('Sesión cerrada con éxito', {
                icon: 1,
                time: 1000,
                end: function() {
                    // 5. 重定向到首页
                    window.location.href = "/";
                }
            });
        } else {
            // 如果layer不可用，直接重定向
            window.location.href = "/";
        }
    } catch (error) {
        console.error('Error durante el cierre de sesión:', error);
        // 确保即使出错也会重定向
        window.location.href = "/";
    }
}

// 配置Layer默认值
if (window.layer) {
    // 修改默认配置
    layer.config({
        title: 'Información', // 修改默认标题为西班牙语
        skin: 'layui-layer-molv', // 使用绿色主题
        skin: 'custom-layer-style' // 使用自定义样式
    });
    
    // 添加自定义样式到头部
    (function() {
        // 创建style元素
        var style = document.createElement('style');
        style.type = 'text/css';
        // 添加自定义layer样式
        style.innerHTML = `
            .custom-layer-style .layui-layer-title {
                background-color: #66CDAA !important;
                color: #fff;
                border: none;
            }
            .custom-layer-style .layui-layer-setwin {
                color: #fff;
            }
        `;
        // 将样式添加到头部
        document.head.appendChild(style);
    })();
}

