var UserUtil = {
    msgStyle: 'background-color:#263238; color:#fff; text-align:center; border:none; font-size:20px; padding:10px;',
    GetFavoritesNew: function () {
        var bIdList = "";
        $(".book_list").each(function () {
            bIdList += "," + $(this).attr("vals");
        });
        if (bIdList != "") {
        }
    },
    GetHistory: function () {
        var bIdList = "";
        $(".book_list").each(function () {
            bIdList += "," + $(this).attr("vals");
        });
        if (bIdList != "") {
        }
    },
    GetChapterInfo: function () {
        var cIdList = "";
        $(".showCName").each(function () {
            cIdList += "," + $(this).attr("vals");
        });
        if (cIdList != "") {
        }
    },
    SignDay: function () {
        if (!signed) {
            signed = true;
        }
    },
    SignDayStatus: function () {
    },
    
    // 登录功能
    login: function(username, password) {
        if (!username || !password) {
            layer.open({
                content: 'Correo y contraseña no pueden estar vacíos',
                style: this.msgStyle,
                time: 2
            });
            return;
        }
        
        $.ajax({
            type: "POST",
            url: "/user/login",
            data: {'username': username, 'password': password},
            dataType: "json",
            success: function(data) {
                if (data.code == 200) {
                    // 登录成功，刷新页面
                    window.location.reload();
                } else {
                    // 显示错误信息
                    layer.open({
                        content: data.msg || 'Login failed',
                        style: UserUtil.msgStyle,
                        time: 2
                    });
                }
            },
            error: function() {
                layer.open({
                    content: 'Network error, please try again later',
                    style: UserUtil.msgStyle,
                    time: 2
                });
            }
        });
    },

    // 发送邮箱验证码
    sendEmailCode: function() {
        var email = $("#txtUsername").val();
        if (!this.validateEmail(email)) {
            layer.open({
                content: 'Please enter a valid email format!',
                style: this.msgStyle,
                time: 2
            });
            return;
        }

        $("#btnSendCode").attr("disabled", "disabled");
        
        $.ajax({
            type: "POST",
            url: "/user/sendEmailCode",
            data: {"username": email},
            dataType: "json",
            success: function(data) {
                if (data.code == 200) {
                    // 开始倒计时
                    UserUtil.startCountdown();
                    layer.open({
                        content: 'Verification code sent',
                        style: UserUtil.msgStyle,
                        time: 2
                    });
                } else {
                    $("#btnSendCode").removeAttr("disabled");
                    layer.open({
                        content: data.msg || 'Failed to send',
                        style: UserUtil.msgStyle,
                        time: 2
                    });
                }
            },
            error: function() {
                $("#btnSendCode").removeAttr("disabled");
                layer.open({
                    content: 'Network error, please try again later',
                    style: UserUtil.msgStyle,
                    time: 2
                });
            }
        });
    },

    // 倒计时功能
    startCountdown: function() {
        var count = 60;
        var countdown = setInterval(function() {
            if (count > 0) {
                $("#btnSendCode").val("Re-send (" + count + ")");
                count--;
            } else {
                clearInterval(countdown);
                $("#btnSendCode").val("获取验证码");
                $("#btnSendCode").removeAttr("disabled");
            }
        }, 1000);
    },

    // 验证邮箱格式
    validateEmail: function(email) {
        return /^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(email);
    },

    // 验证密码格式
    validatePassword: function(password) {
        return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{6,20}$/.test(password);
    },

    // 注册功能
    register: function() {
        var email = $("#txtUsername").val();
        var password = $("#txtPassword").val();
        var code = $("#txtCode").val();

        if (!this.validateEmail(email)) {
            layer.open({
                content: 'Please enter a valid email format!',
                style: this.msgStyle,
                time: 2
            });
            return;
        }

        if (!this.validatePassword(password)) {
            layer.open({
                content: 'The password must contain uppercase and lowercase letters and numbers, and must be 6-20 characters long!',
                style: this.msgStyle,
                time: 2
            });
            return;
        }

        if (!code) {
            layer.open({
                content: 'Please enter the verification code!',
                style: this.msgStyle,
                time: 2
            });
            return;
        }

        $.ajax({
            type: "POST",
            url: "/user/register",
            contentType: "application/json",
            data: JSON.stringify({
                "username": email,
                "password": password,
                "code": code
            }),
            success: function(data) {
                if (data.code == 200) {
                    layer.open({
                        content: 'Registration successful!',
                        style: UserUtil.msgStyle,
                        time: 2,
                        end: function() {
                            window.location.href = "/"; // 注册成功后跳转到首页
                        }
                    });
                } else {
                    layer.open({
                        content: data.msg || 'Registration failed',
                        style: UserUtil.msgStyle,
                        time: 2
                    });
                }
            },
            error: function() {
                layer.open({
                    content: 'Network error, please try again later',
                    style: UserUtil.msgStyle,
                    time: 2
                });
            }
        });
    }
}

// 页面加载完成后的事件绑定
$(document).ready(function() {
    // 登录表单提交
    $("#loginForm").on("submit", function(e) {
        e.preventDefault();
        var username = $("#txtUsername").val();
        var password = $("#txtPassword").val();
        UserUtil.login(username, password);
    });

    // 发送验证码按钮点击
    $("#btnSendCode").on("click", function() {
        UserUtil.sendEmailCode();
    });

    // 注册表单提交
    $("#registerForm").on("submit", function(e) {
        e.preventDefault();
        UserUtil.register();
    });
});