var UserPay = {
    // 欧元充值选项 [金额, 描述]
    czData: [
        [10, "1000 X Coins"], 
        [20, "2000 X Coins"], 
        [50, "5250 X Coins"], 
        [100, "11000 X Coins"]
    ],
    
    // 计算X Coins数量（包含优惠）
    calculateCoins: function(amount) {
        let coinsAmount = amount * 100; // 基础兑换率：1欧元 = 100 X Coins
        
        // 添加优惠：50欧多5%，100欧多10%
        if (amount >= 100) {
            coinsAmount = Math.floor(coinsAmount * 1.1); // 10%优惠
        } else if (amount >= 50) {
            coinsAmount = Math.floor(coinsAmount * 1.05); // 5%优惠
        }
        
        return coinsAmount;
    },
    
    // 提交支付表单
    sendPay: function() {
        $("#payform").submit();
    }
}

// 初始化PayPal按钮
function initPayPalButton(amount, currency, coinsAmount) {
    // 清空PayPal按钮容器
    document.getElementById('paypal-button-container').innerHTML = '';
    
    // 检查PayPal SDK是否已加载
    if (!window.paypal) {
        console.error("PayPal SDK not loaded");
        document.getElementById('result-message').innerHTML = "Error: PayPal SDK not loaded. Please refresh the page or try again later.";
        return;
    }
    
    try {
        // 初始化PayPal按钮 - 使用更简单的方式
        paypal.Buttons({
            // 配置按钮样式
            style: {
                color: 'blue',
                shape: 'rect',
                label: 'pay'
            },
            
            // 创建订单
            createOrder: function() {
                // 使用表单提交方式，而不是API调用
                document.getElementById('pValue').value = amount;
                document.getElementById('currencyType').value = currency;
                
                // 显示处理消息
                document.getElementById('result-message').innerHTML = "Redirecting to PayPal...";
                
                // 提交表单
                document.getElementById('payform').submit();
                
                // 返回一个永远不会解析的Promise，因为我们已经提交了表单
                return new Promise(function() {});
            },
            
            // 由于我们使用表单提交，这个函数不会被调用
            onApprove: function() {
                return false;
            }
        }).render('#paypal-button-container');
    } catch (error) {
        console.error("Error initializing PayPal button:", error);
        document.getElementById('result-message').innerHTML = "Error initializing PayPal button. Please refresh the page or try again later.";
    }
}