var checkbg = "#A7A7A7";
var nr_body = document.getElementById("read");//页面body
var huyandiv = document.getElementById("huyandiv");//护眼div
var lightdiv = document.getElementById("lightdiv");//灯光div
var fontfont = document.getElementById("fontfont");//字体div
var fontbig = document.getElementById("fontbig");//大字体div
var fontmiddle = document.getElementById("fontmiddle");//中字体div
var fontsmall = document.getElementById("fontsmall");//小字体div
var nr1 =  document.getElementById("chaptercontent");//内容div
//内容页用户设置
function nr_setbg(intype){
    var huyandiv = document.getElementById("huyandiv");
    var light = document.getElementById("lightdiv");
    console.log("设置背景类型:", intype);
    
    if(intype == "huyan"){
        console.log("切换阅读模式");
        // 如果已处于阅读模式，则切换回普通模式
        if(huyandiv.className == "button huyanoff"){
            document.cookie="light=no;path=/";
            set("light","no");
        } else {
            // 如果处于夜间模式或普通模式，先关闭当前模式
            document.cookie="light=no;path=/";
            set("light","no");
            // 然后切换到阅读模式
            setTimeout(function() {
                document.cookie="light=huyan;path=/";
                set("light","huyan");
            }, 100);
        }
    }
    
    if(intype == "light"){
        console.log("切换夜间模式");
        // 如果已处于夜间模式，则切换回普通模式
        if(light.innerHTML == "Modo día"){
            document.cookie="light=no;path=/";
            set("light","no");
        } else {
            // 如果处于阅读模式或普通模式，先关闭当前模式
            document.cookie="light=no;path=/";
            set("light","no");
            // 然后切换到夜间模式
            setTimeout(function() {
                document.cookie="light=yes;path=/";
                set("light","yes");
            }, 100);
        }
    }
    
    // 字体大小设置保持不变
    if(intype == "big"){
        document.cookie="font=big;path=/";
        set("font","big");
    }
    if(intype == "middle"){
        document.cookie="font=middle;path=/";
        set("font","middle");
    }
    if(intype == "small"){
        document.cookie="font=small;path=/";
        set("font","small");
    }
    
    // 背景色设置逻辑
    if(intype == "bg_white" || intype == "bg_grey" || intype == "bg_paper" || intype == "bg_green"){
        // 检查当前是否处于夜间模式或阅读模式
        var currentLight = getCurrentLightSetting();
        if(currentLight == "yes" || currentLight == "huyan") {
            console.log("无法更改背景色：当前处于夜间模式或阅读模式");
            // 提示用户需要先退出当前模式
            if(typeof layer !== 'undefined') {
                layer.msg("Por favor, desactive el modo noche o Eyesafe primero");
            } else {
                alert("Por favor, desactive el modo noche o Eyesafe primero");
            }
            return;
        }
        
        // 根据选择保存背景色设置
        if(intype == "bg_white") {
            document.cookie="bgcolor=white;path=/";
            set("bgcolor","white");
        } else if(intype == "bg_grey") {
            document.cookie="bgcolor=grey;path=/";
            set("bgcolor","grey");
        } else if(intype == "bg_paper") {
            document.cookie="bgcolor=paper;path=/";
            set("bgcolor","paper");
        } else if(intype == "bg_green") {
            document.cookie="bgcolor=green;path=/";
            set("bgcolor","green");
        }
    }
}

//内容页读取设置
function getset(){
    var strCookie=document.cookie;
    var arrCookie=strCookie.split("; ");
    var light;
    var bgcolor;

    // 先读取灯光设置
    for(var i=0;i<arrCookie.length;i++){
        var arr=arrCookie[i].split("=");
        if("light"==arr[0]){
            light=arr[1];
            break;
        }
    }
    
    // 读取背景色
    for(var i=0;i<arrCookie.length;i++){
        var arr=arrCookie[i].split("=");
        if("bgcolor"==arr[0]){
            bgcolor=arr[1];
            break;
        }
    }

    // 灯光设置默认为正常模式(no)
    if(!light) {
        light = "no";
    }
    
    //light - 优先应用灯光模式设置
    if(light == "yes"){
        set("light","yes");
    }
    else if(light == "no"){
        set("light","no");
        
        // 记录用户的背景色选择，但不实际应用（普通模式总是使用绿色背景）
        if(!bgcolor) {
            // 如果用户没有选择过背景色，设置默认为绿色
            document.cookie="bgcolor=green;path=/";
        }
    }
    else if(light == "huyan"){
        set("light","huyan");
    }
}


//内容页读取设置
function getset1(){
    var strCookie=document.cookie;
    var arrCookie=strCookie.split("; ");
    var light;
    var font;

    for(var j=0;j<arrCookie.length;j++){
        var arr=arrCookie[j].split("=");
        if("font"==arr[0]){
            font=arr[1];
            break;
        }
    }

    //font
    if(font == "big"){
        set("font","big");
    }
    else if(font == "middle"){
        set("font","middle");
    }
    else if(font == "small"){
        set("font","small");
    }
    else{
        set("font","middle");
    }
}

//内容页应用设置
function set(intype,p){
    console.log("应用设置:", intype, p);
    //var nr_title =  document.getElementById("top1");//文章标题
    //var nr_title =  document.getElementById("nr_title");//文章标题
    //var shuqian_2 = document.getElementById("shuqian_2");//书签链接

    //var pt_prev =  document.getElementById("pt_prev1");
    //var pt_mulu =  document.getElementById("pt_mulu1");
    //var pt_next =  document.getElementById("pt_next1");
    //var pb_prev =  document.getElementById("pb_prev1");
    //var pb_mulu =  document.getElementById("pb_mulu1");
    //var pb_next =  document.getElementById("pb_next1");


    //灯光
    if(intype == "light"){
        if(p == "yes"){
            //关灯（开启夜间模式）
            console.log("开启夜间模式");
            if(lightdiv) {
                lightdiv.innerHTML = "Modo día";
                lightdiv.className="button lighton";
            }
            if(nr_body) nr_body.style.backgroundColor = "#000";
            if(nr1) {
                nr1.style.color = "#999";
                nr1.style.backgroundColor = "#000";
            }
            
            // 应用到文本内容区域及整个页面
            if(document.getElementById("text-content-area")) {
                document.getElementById("text-content-area").style.backgroundColor = "#000";
            }
            document.body.style.backgroundColor = "#000";

            // 保持Eyesafe按钮文本不变
            if(huyandiv) {
                huyandiv.innerHTML = "Eyesafe";
                huyandiv.className="button huyanoff";
            }
            
            // 更新设置区域的背景色
            updateSettingsAreaBackground("#000");
        }
        else if(p == "no"){
            //开灯（关闭夜间模式，回到普通模式）
            console.log("关闭夜间模式，应用绿色背景");
            if(lightdiv) {
                lightdiv.innerHTML = "Modo noche";
                lightdiv.className="button lightoff";
                // 应用Eyesafe样式到Modo día按钮
                lightdiv.style.border = "1px solid #64c878";
                lightdiv.style.boxShadow = "0 1px 2px #b9ecc4 inset, 0 -1px 0 #6c9f76 inset, 0 -2px 3px #b9ecc4 inset";
                lightdiv.style.background = "-webkit-linear-gradient(top, #90dfa2, #84d494)";
                // 确保文本垂直居中
                lightdiv.style.display = "flex";
                lightdiv.style.justifyContent = "center";
                lightdiv.style.alignItems = "center";
            }
            
            // 总是使用绿色背景作为普通模式的背景色
            var bgColor = "#d8e2c8"; // 使用绿色背景
            
            // 保存用户的背景色选择，但不影响默认的绿色背景
            var savedBgColor = getSavedBackgroundColor();
            if(savedBgColor == "grey" || savedBgColor == "paper" || savedBgColor == "white") {
                // 如果用户选择了其他颜色，仍然记录下来但使用绿色
                console.log("用户选择了其他背景色，但普通模式使用绿色背景");
            }
            
            if(nr_body) nr_body.style.backgroundColor = bgColor;
            if(nr1) {
                nr1.style.color = "#000";
                nr1.style.backgroundColor = bgColor;
            }
            
            // 应用到文本内容区域及整个页面
            if(document.getElementById("text-content-area")) {
                document.getElementById("text-content-area").style.backgroundColor = bgColor;
            }
            document.body.style.backgroundColor = bgColor;

            if(huyandiv) {
                huyandiv.innerHTML = "Eyesafe";
                huyandiv.className="button huyanon";
            }
            
            // 更新设置区域的背景色
            updateSettingsAreaBackground(bgColor);
        }
        else if(p == "huyan"){
            //阅读模式
            console.log("应用阅读模式");
            if(lightdiv) {
                lightdiv.innerHTML = "Modo noche";
                lightdiv.className="button lightoff";
            }
            if(huyandiv) {
                // 使用与huyanon相同的样式，但将类名改为huyanoff
                huyandiv.innerHTML = "Eyesafe off";
                // 使用相同的样式，只改变类名
                huyandiv.className="button huyanoff";
                // 手动添加huyanon的样式，确保背景色一致
                huyandiv.style.border = "1px solid #64c878";
                huyandiv.style.boxShadow = "0 1px 2px #b9ecc4 inset, 0 -1px 0 #6c9f76 inset, 0 -2px 3px #b9ecc4 inset";
                huyandiv.style.background = "-webkit-linear-gradient(top, #90dfa2, #84d494)";
                // 确保文本垂直居中
                huyandiv.style.display = "flex";
                huyandiv.style.justifyContent = "center";
                huyandiv.style.alignItems = "center";
            }
            
            // 设置为米黄色背景
            var bgColor = "#f5f5dc"; // 阅读模式专用背景色
            if(nr_body) nr_body.style.backgroundColor = bgColor;
            if(nr1) {
                nr1.style.backgroundColor = bgColor;
                nr1.style.color = "#000";
            }
            
            // 应用到文本内容区域及整个页面
            if(document.getElementById("text-content-area")) {
                document.getElementById("text-content-area").style.backgroundColor = bgColor;
            }
            document.body.style.backgroundColor = bgColor;
            
            // 更新设置区域的背景色
            updateSettingsAreaBackground(bgColor);
        }
    }
    //字体
    if(intype == "font"){
        fontsmall.className="sizebg";
        if(p == "big"){
            fontbig.className="button sizebgon";
            nr1.style.fontSize="25px";
            fontmiddle.className="sizebg";
            fontsmall.className="sizebg";
        }
        if(p == "middle"){
            fontmiddle.className="button sizebgon";
            nr1.style.fontSize = "20px";
            fontbig.className="sizebg";
            fontsmall.className="sizebg";
        }
        if(p == "small"){
            fontsmall.className="button sizebgon";
            nr1.style.fontSize = "14px";
            fontbig.className="sizebg";
            fontmiddle.className="sizebg";
        }
    }
    
    //背景色
    if(intype == "bgcolor"){
        // 检查当前是否处于夜间模式或阅读模式
        var currentLight = getCurrentLightSetting();
        if(currentLight == "yes" || currentLight == "huyan") {
            console.log("无法应用背景色：当前处于夜间模式或阅读模式");
            // 仍然保存用户的背景色选择，但不立即应用
            return;
        }
        
        var bgColor = "#fff"; // 默认白色
        
        if(p == "white"){
            bgColor = "#fff";
        }
        if(p == "grey"){
            bgColor = "#e3e3e3";
        }
        if(p == "paper"){
            bgColor = "#e1c8b1";
        }
        if(p == "green"){
            bgColor = "#d8e2c8";
        }
        
        // 应用到内容区域
        if(nr1) nr1.style.backgroundColor = bgColor;
        if(document.getElementById("text-content-area")) 
            document.getElementById("text-content-area").style.backgroundColor = bgColor;
        nr1.style.color = "#000";
        
        // 更新设置区域的背景色
        updateSettingsAreaBackground(bgColor);
    }
}

// 添加辅助函数，获取当前保存的背景色设置
function getSavedBackgroundColor() {
    var strCookie = document.cookie;
    var arrCookie = strCookie.split("; ");
    var bgcolor = "white"; // 默认为白色
    
    for(var i = 0; i < arrCookie.length; i++) {
        var arr = arrCookie[i].split("=");
        if("bgcolor" == arr[0]) {
            bgcolor = arr[1];
            break;
        }
    }
    
    return bgcolor;
}

// 添加辅助函数，获取当前的灯光设置
function getCurrentLightSetting() {
    var strCookie = document.cookie;
    var arrCookie = strCookie.split("; ");
    var light = "no"; // 默认为普通模式
    
    for(var i = 0; i < arrCookie.length; i++) {
        var arr = arrCookie[i].split("=");
        if("light" == arr[0]) {
            light = arr[1];
            break;
        }
    }
    
    return light;
}

// 在页面加载完成后初始化DOM元素引用
window.onload = function() {
    // 重新获取DOM元素
    nr_body = document.getElementById("read"); //页面body
    huyandiv = document.getElementById("huyandiv"); //护眼div
    lightdiv = document.getElementById("lightdiv"); //灯光div
    fontbig = document.getElementById("fontbig"); //大字体div
    fontmiddle = document.getElementById("fontmiddle"); //中字体div
    fontsmall = document.getElementById("fontsmall"); //小字体div
    nr1 = document.getElementById("chaptercontent"); //内容div
    
    console.log("DOM elements initialized");
    console.log("nr_body:", nr_body);
    console.log("huyandiv:", huyandiv);
    console.log("lightdiv:", lightdiv);
    console.log("fontbig:", fontbig);
    console.log("fontmiddle:", fontmiddle);
    console.log("fontsmall:", fontsmall);
    console.log("nr1:", nr1);
    
    // 应用保存的设置
    getset();
    getset1();
    
    // 确保导航和设置区域背景色不受影响
    var navAreas = document.querySelectorAll('.nav-area');
    for (var i = 0; i < navAreas.length; i++) {
        navAreas[i].style.backgroundColor = "#f2f2f2";
    }
    
    // 应用背景色到设置区域及其所有文本
    applyBackgroundColorToSettings();
    
    // 确保普通模式下Modo noche按钮也应用绿色样式
    var currentLight = getCurrentLightSetting();
    if(currentLight == "no" && lightdiv) {
        lightdiv.style.border = "1px solid #64c878";
        lightdiv.style.boxShadow = "0 1px 2px #b9ecc4 inset, 0 -1px 0 #6c9f76 inset, 0 -2px 3px #b9ecc4 inset";
        lightdiv.style.background = "-webkit-linear-gradient(top, #90dfa2, #84d494)";
        lightdiv.style.display = "flex";
        lightdiv.style.justifyContent = "center";
        lightdiv.style.alignItems = "center";
    }
};

// 新增函数：更新设置区域的背景颜色
function updateSettingsAreaBackground(bgColor) {
    var settingsArea = document.querySelector('.settings-area');
    if (settingsArea) {
        // 直接使用传入的背景色，与内容区域保持一致
        settingsArea.style.backgroundColor = bgColor;
        
        // 根据背景色亮度决定文本颜色
        var textColor = isLightColor(bgColor) ? "#000000" : "#FFFFFF";
        
        // 更新设置区域中非按钮文本的颜色
        var spans = settingsArea.querySelectorAll('span');
        for(var i = 0; i < spans.length; i++) {
            spans[i].style.color = textColor;
        }
        
        // 文本链接颜色
        var normalLinks = settingsArea.querySelectorAll('a:not(.button):not(.sizebg)');
        for(var i = 0; i < normalLinks.length; i++) {
            normalLinks[i].style.color = textColor;
        }
        
        // 确保按钮文字始终为白色并且垂直居中
        var buttons = settingsArea.querySelectorAll('.button');
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].style.color = "#fff";
            buttons[i].style.display = "flex";
            buttons[i].style.justifyContent = "center";
            buttons[i].style.alignItems = "center";
        }
        
        // 确保字体大小按钮也垂直居中
        var sizeButtons = settingsArea.querySelectorAll('.sizebg');
        for (var i = 0; i < sizeButtons.length; i++) {
            sizeButtons[i].style.display = "flex";
            sizeButtons[i].style.justifyContent = "center";
            sizeButtons[i].style.alignItems = "center";
        }
    }
}

// 辅助函数：判断颜色是否为浅色
function isLightColor(color) {
    // 白色和米黄色等浅色返回true，黑色等深色返回false
    // 确保绿色背景始终被视为浅色
    return color === "#fff" || color === "#f5f5dc" || color === "#e3e3e3" || 
           color === "#e1c8b1" || color === "#d8e2c8" || color.toLowerCase() === "#ffffff" ||
           color.indexOf("90dfa2") > -1 || color.indexOf("84d494") > -1; // 添加对渐变绿色背景的支持
}

// 替换原有的applyBackgroundColorToSettings函数
function applyBackgroundColorToSettings() {
    // 获取当前背景色
    var currentLight = getCurrentLightSetting();
    var bgColor = "#d8e2c8"; // 默认为绿色背景
    
    if(currentLight == "yes") {
        // 夜间模式
        bgColor = "#000";
    } else if(currentLight == "huyan") {
        // 阅读模式
        bgColor = "#f5f5dc";
    } else {
        // 普通模式 - 始终使用绿色背景
        bgColor = "#d8e2c8";
    }
    
    // 更新设置区域背景
    updateSettingsAreaBackground(bgColor);
}
