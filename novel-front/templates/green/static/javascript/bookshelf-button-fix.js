/**
 * 书签按钮状态修复工具
 * 解决书签按钮点击后状态不更新的问题
 * 优化版本：减少AJAX请求和DOM操作次数
 */
(function() {
    // 缓存变量，避免重复请求
    var lastCheckTime = 0;
    var lastBookId = null;
    var lastStatus = null;
    var updating = false;
    
    // 等待文档加载完成，使用一次性初始化
    $(document).ready(function() {
        // 检查用户是否登录的函数
        function checkUserLogin() {
            var isLogin = false;
            
            // 尝试读取用户登录状态
            try {
                // 根据实际情况选择合适的方法检查登录状态
                // 1. 检查cookie中是否有登录标识
                if ($.cookie && ($.cookie("user_token") || $.cookie("JSESSIONID"))) {
                    isLogin = true;
                }
                
                // 2. 检查全局变量
                if (typeof window.isLogin !== "undefined") {
                    isLogin = window.isLogin;
                }
            } catch(e) {
                console.error("检查登录状态出错:", e);
            }
            
            return isLogin;
        }
        
        // 强制更新按钮状态的函数，加入节流控制
        function forceButtonUpdate() {
            // 如果正在更新，则跳过
            if (updating) return;
            
            // 获取书籍ID
            var bookId = $("#bookId").val();
            if (!bookId) return;
            
            // 如果最近检查过且是同一个书籍，则跳过
            var now = Date.now();
            if (lastBookId === bookId && now - lastCheckTime < 5000) {
                return;
            }
            
            // 检查用户是否登录
            if (!checkUserLogin()) {
                // 未登录，隐藏按钮
                $("#cFavs").hide();
                return;
            }
            
            // 设置状态为正在更新
            updating = true;
            lastCheckTime = now;
            lastBookId = bookId;
            
            // 检查书籍是否在书架中
            $.ajax({
                type: "GET",
                url: "/user/queryIsInShelf",
                data: {'bookId': bookId},
                dataType: "json",
                cache: false,
                success: function(data) {
                    if (data.code == 200) {
                        var $cFavs = $("#cFavs");
                        
                        // 更新lastStatus
                        lastStatus = data.data === true;
                        
                        if (data.data === true) {
                            // 已在书架中，显示移除选项
                            $cFavs.html("Quitar");
                            $cFavs.attr("title", "Quitar de estantería");
                            $cFavs.attr("onclick", "javascript:BookDetail.RemoveFromShelf();");
                            $cFavs.data("status", "in-shelf");
                            $cFavs.show(); // 确保按钮可见
                        } else {
                            // 未在书架中，显示添加选项
                            $cFavs.html("Añadir");
                            $cFavs.attr("title", "Añadir a estantería");
                            $cFavs.attr("onclick", "javascript:BookDetail.AddFavorites();");
                            $cFavs.data("status", "not-in-shelf");
                            $cFavs.show(); // 确保按钮可见
                        }
                        
                        // 确保样式正确
                        $cFavs.css({
                            'color': '#fff',
                            'font-weight': 'normal',
                            'font-family': 'Arial, sans-serif'
                        });
                    } else if (data.code == 1001) {
                        // 用户未登录，隐藏按钮
                        $("#cFavs").hide();
                    }
                },
                error: function() {
                    console.error("书架状态检查失败");
                },
                complete: function() {
                    // 请求完成后修改状态
                    updating = false;
                }
            });
        }
        
        // 优化的按钮点击处理函数
        $(document).on("click", "#cFavs", function(e) {
            // 首先检查用户是否登录
            if (!checkUserLogin()) {
                e.preventDefault();
                e.stopPropagation();
                
                // 隐藏按钮并提示用户登录
                $(this).hide();
                layer.alert("Por favor, inicie sesión para usar esta función", {icon: 0});
                return false;
            }
        });
        
        // 在页面加载时隐藏按钮，避免闪烁
        $("#cFavs").hide();
        
        // 页面加载后检查一次按钮状态（延迟执行，让其他脚本先初始化）
        setTimeout(forceButtonUpdate, 1000);
        
        // 添加全局API请求拦截器，但限制处理的API类型和频率
        var lastAjaxTime = 0;
        $(document).ajaxComplete(function(event, xhr, settings) {
            // 节流控制，避免频繁触发
            var now = Date.now();
            if (now - lastAjaxTime < 1000) {
                return;
            }
            
            // 检测是否是添加或删除书架的请求
            if (
                settings.url.indexOf("/user/addToBookShelf") > -1 || 
                settings.url.indexOf("/user/removeFromBookShelf") > -1
            ) {
                lastAjaxTime = now;
                
                // 如果返回的是未登录，隐藏按钮
                try {
                    var responseJSON = xhr.responseJSON;
                    if (responseJSON && responseJSON.code == 1001) {
                        $("#cFavs").hide();
                        return;
                    }
                } catch (e) {
                    console.error("解析响应出错:", e);
                }
                
                // 给操作一些时间完成，然后更新按钮状态
                setTimeout(forceButtonUpdate, 1000);
            }
        });
    });
})(); 