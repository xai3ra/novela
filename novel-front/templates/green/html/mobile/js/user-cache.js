/**
 * 用户信息缓存处理工具
 * 用于解决页面加载时闪烁问题
 */

// 页面加载时立即执行，尝试从缓存加载用户信息
(function() {
    try {
        // 从localStorage获取缓存的用户信息
        var cachedUserInfo = localStorage.getItem('userInfoCache');
        if (cachedUserInfo) {
            var userInfo = JSON.parse(cachedUserInfo);
            
            // 检查缓存是否过期（30分钟过期）
            var now = new Date().getTime();
            var cacheTime = userInfo.timestamp || 0;
            
            // 如果缓存未过期，使用缓存数据预填充页面
            if (now - cacheTime < 30 * 60 * 1000) {
                // 查找并填充用户名
                if (userInfo.nickName && document.getElementById('my_name')) {
                    document.getElementById('my_name').textContent = userInfo.nickName;
                }
                
                // 查找并填充用户余额
                if (userInfo.accountBalance !== undefined && document.getElementById('accountBalance')) {
                    document.getElementById('accountBalance').textContent = userInfo.accountBalance;
                }
                
                // 查找并填充用户头像
                if (userInfo.userPhoto && document.getElementById('imgLogo')) {
                    document.getElementById('imgLogo').src = userInfo.userPhoto;
                }
            }
        }
    } catch (e) {
        console.error('Error loading cached user info:', e);
    }
})();

/**
 * 更新用户信息缓存
 * @param {Object} userData - 用户信息对象
 */
function updateUserInfoCache(userData) {
    if (!userData) return;
    
    try {
        var userInfo = {
            nickName: userData.nickName || userData.username || '',
            accountBalance: userData.accountBalance || 0,
            userPhoto: userData.userPhoto || '',
            timestamp: new Date().getTime()
        };
        localStorage.setItem('userInfoCache', JSON.stringify(userInfo));
    } catch (e) {
        console.error('Error updating user info cache:', e);
    }
}

/**
 * 提前预加载用户信息到缓存 (已禁用，避免干扰登录)
 * 此函数仅用于参考，不再主动调用
 */
/*
function preloadUserInfo() {
    $.ajax({
        type: "get",
        url: "/user/userInfo",
        data: {},
        dataType: "json",
        async: true,
        success: function (data) {
            if (data.code == 200 && data.data) {
                updateUserInfoCache(data.data);
            }
        },
        error: function (error) {
            console.error('Failed to preload user info', error);
        }
    });
}
*/ 