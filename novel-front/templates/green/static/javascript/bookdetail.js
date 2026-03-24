var BookDetail = {
    wepDomain: 'novela.com',
    msgStyle: 'background-color:#263238; color:#fff; text-align:center; border:none; font-size:20px; padding:10px;',
    reShowCover: function () {
        //$(".cCover").height($(".cDetail").height());
        //$(".cCover").width($(".cDetail").width());
    },
    DescriptionMore: function (sClass) {
        if (sClass == "") {
            if ($("#pDesMore").html().length > 150) {
                $("#divDescription").html($("#pDesMore").html().substring(0, 150) + "<a href=\"javascript:void(0);\" class=\"info_txt_more\" onclick=\"javascript:BookDetail.DescriptionMore('down');\">展开<img src=\"../images/arrow_d.png\" /></a>");
            } else {
                $("#divDescription").html($("#pDesMore").html());
            }
        } else {
            $("#divDescription").html($("#pDesMore").html() + "<a href=\"javascript:void(0);\"  class=\"info_txt_more\"  onclick=\"javascript:BookDetail.DescriptionMore('');\">收起<img src=\"../images/arrow_t.png\" /></a>");
        }
    },
    CheckInShelf: function (bookId) {
        bookId = bookId || $("#bookId").val();
        if (!bookId) return;
        
        // 判断当前页面类型
        var isReadPage = window.location.href.indexOf('/book/') > -1 && 
                         window.location.href.split('/').length > 5; // 阅读页面URL结构更深
        
        $.ajax({
            type: "GET",
            url: "/user/queryIsInShelf",
            data: {'bookId': bookId},
            dataType: "json",
            success: function (data) {
                if (data.code == 200) {
                    if (data.data === true) {
                        // 已在书架中，显示移除选项
                        if (isReadPage) {
                            // 阅读页面 - 只修改类名，不修改内部HTML
                            $(".li_shelf").hide();
                            $(".li_shelfed").show();
                        } else {
                            // 详情页面 - 设置cFavs按钮属性而不是替换HTML
                            var $cFavs = $("#cFavs");
                            $cFavs.text("Quitar");
                            $cFavs.attr("title", "Quitar de estantería");
                            $cFavs.attr("onclick", "javascript:BookDetail.RemoveFromShelf();");
                            $cFavs.show(); // 确保按钮可见
                        }
                        jQuery.cookie("u-faorites", "1");
                    } else {
                        // 未在书架中，显示添加选项
                        if (isReadPage) {
                            // 阅读页面 - 只修改类名，不修改内部HTML
                            $(".li_shelf").show();
                            $(".li_shelfed").hide();
                        } else {
                            // 详情页面 - 设置cFavs按钮属性而不是替换HTML
                            var $cFavs = $("#cFavs");
                            $cFavs.text("Añadir");
                            $cFavs.attr("title", "Añadir a estantería");
                            $cFavs.attr("onclick", "javascript:BookDetail.AddFavorites();");
                            $cFavs.show(); // 确保按钮可见
                        }
                        jQuery.cookie("u-faorites", "0");
                    }
                } else if (data.code == 1001) {
                    // 未登录 - 不显示Añadir或Quitar按钮
                    if (!isReadPage) {
                        // 在详情页面隐藏书架按钮
                        var $cFavs = $("#cFavs");
                        $cFavs.hide(); // 完全隐藏按钮
                    } else {
                        // 阅读页面
                        $(".li_shelf").hide();
                        $(".li_shelfed").hide();
                    }
                }
            }
        });
    },
    RemoveFromShelf: function(bookId) {
        bookId = bookId || $("#bookId").val();
        if (!bookId) return;
        
        // 禁用按钮，防止重复点击
        var $cFavs = $("#cFavs");
        $cFavs.prop("disabled", true);
        
        $.ajax({
            type: "DELETE",
            url: "/user/removeFromBookShelf/" + bookId,
            dataType: "json",
            success: function (data) {
                if (data.code == 200) {
                    // 移除成功，显示添加选项
                    var isReadPage = window.location.href.indexOf('/book/') > -1 && window.location.href.indexOf('.html') > -1;
                    
                    // 强力更新按钮状态的函数
                    function forceUpdateButton() {
                        if (isReadPage) {
                            // 阅读页面
                            $(".li_shelf").show();
                            $(".li_shelfed").hide();
                        } else {
                            // 详情页面 - 设置cFavs按钮属性并确保样式不被覆盖
                            var $cFavs = $("#cFavs");
                            $cFavs.html("Añadir"); // 使用html代替text确保完全替换内容
                            $cFavs.attr("title", "Añadir a estantería");
                            $cFavs.attr("onclick", "javascript:BookDetail.AddFavorites();");
                            $cFavs.data("status", "not-in-shelf"); // 添加数据属性标记状态
                            
                            // 重置样式但保留文本和功能
                            $cFavs.css({
                                'color': '#fff',
                                'font-weight': 'normal',
                                'font-family': 'Arial, sans-serif'
                            });
                        }
                    }
                    
                    // 只执行一次，减少不必要的重绘
                    forceUpdateButton();
                    
                    // 只使用一个延迟调用，减少执行次数
                    setTimeout(forceUpdateButton, 500);
                    
                    jQuery.cookie("u-faorites", "0");
                    layer.msg("Libro eliminado de tu estantería", {icon: 1, time: 1500});
                } else if (data.code == 1001) {
                    // 未登录 - 无需重定向，只需隐藏按钮
                    var $cFavs = $("#cFavs");
                    $cFavs.hide();
                    layer.alert("Por favor, inicie sesión para usar esta función", {icon: 0});
                } else {
                    layer.alert(data.msg || "Error al eliminar");
                }
            },
            error: function () {
                layer.alert('Error de red');
            },
            complete: function() {
                // 请求完成后启用按钮
                $cFavs.prop("disabled", false);
            }
        });
    },
    AddFavorites: function (BId, CId, layerStatus) {
        var bookId = $("#bookId").val() || BId;
        var preContentId = $("#preContentId").val() || CId;
        
        // 禁用按钮，防止重复点击
        var $cFavs = $("#cFavs");
        $cFavs.prop("disabled", true);
        
        $.ajax({
            type: "POST",
            url: "/user/addToBookShelf",
            data: {'bookId': bookId, 'preContentId': preContentId},
            dataType: "json",
            success: function (data) {
                if (data.code == 200) {
                    // 添加成功，显示移除选项
                    var isReadPage = window.location.href.indexOf('/book/') > -1 && window.location.href.indexOf('.html') > -1;
                    
                    // 强力更新按钮状态的函数
                    function forceUpdateButton() {
                        if (isReadPage) {
                            // 阅读页面
                            $(".li_shelf").hide();
                            $(".li_shelfed").show();
                        } else {
                            // 详情页面 - 设置cFavs按钮属性并确保样式不被覆盖
                            var $cFavs = $("#cFavs");
                            $cFavs.html("Quitar"); // 使用html代替text确保完全替换内容
                            $cFavs.attr("title", "Quitar de estantería");
                            $cFavs.attr("onclick", "javascript:BookDetail.RemoveFromShelf();");
                            $cFavs.data("status", "in-shelf"); // 添加数据属性标记状态
                            
                            // 重置样式但保留文本和功能
                            $cFavs.css({
                                'color': '#fff',
                                'font-weight': 'normal',
                                'font-family': 'Arial, sans-serif'
                            });
                        }
                    }
                    
                    // 只执行一次，减少不必要的重绘
                    forceUpdateButton();
                    
                    // 只使用一个延迟调用，减少执行次数
                    setTimeout(forceUpdateButton, 500);
                    
                    jQuery.cookie("u-faorites", "1");
                    
                    if (layerStatus == 1 || !layerStatus) {
                        layer.msg("Libro añadido a tu estantería", {icon: 1, time: 1500});
                    }
                } else if (data.code == 1001) {
                    // 未登录 - 无需重定向，只需隐藏按钮
                    var $cFavs = $("#cFavs");
                    $cFavs.hide();
                    layer.alert("Por favor, inicie sesión para usar esta función", {icon: 0});
                } else {
                    layer.alert(data.msg || "Error al añadir");
                }
            },
            error: function () {
                layer.alert('Error de red');
            },
            complete: function() {
                // 请求完成后启用按钮
                $cFavs.prop("disabled", false);
            }
        });
    },
    GetFavorites: function (BId) {
        // 使用新的查询方法替代cookie检查
        this.CheckInShelf(BId);
    },
    GetUserBookLevel: function (idList, bId) {
        if (idList.length > 2) {
        }
    },
    GetUserLevel: function (mTotal) {
        if (mTotal != undefined) {
            var iTotal = parseInt(mTotal);
            if (iTotal < 500) {
                return ["user_level1", "见习"];
            } else if (iTotal < 2000) {
                return ["user_level2", "学徒"];
            } else if (iTotal < 5000) {
                return ["user_level3", "弟子"];
            } else if (iTotal < 10000) {
                return ["user_level4", "执事"];
            } else if (iTotal < 20000) {
                return ["user_level5", "舵主"];
            } else if (iTotal < 30000) {
                return ["user_level6", "堂主"];
            } else if (iTotal < 40000) {
                return ["user_level7", "护法"];
            } else if (iTotal < 50000) {
                return ["user_level8", "长老"];
            } else if (iTotal < 70000) {
                return ["user_level9", "掌门"];
            } else if (iTotal < 100000) {
                return ["user_level10", "宗师"];
            } else {
                return ["user_level11", "盟主"];
            }
        } else {
            return ["user_level1", "见习"];
        }
    },
    SaveComment: function (cmtBId, cmtCId, cmtDetail) {
        if (!isLogin) {
            layer.alert('Por favor, inicie sesión primero');
            return;
        }
        var cmtDetailTemp = cmtDetail.replace(/(^\s*)/g, "");
        if (cmtDetailTemp == '') {
            layer.alert('Por favor, ingrese contenido para su comentario');
            return;
        }
        if (cmtDetailTemp.length < 5) {
            layer.alert('El comentario debe tener más de 5 caracteres');
            return;
        }
        if (cmtDetail.length < 5) {
            layer.alert('El comentario debe tener más de 5 caracteres');
            return;
        }
        $.ajax({
            type: "POST",
            url: "/book/addBookComment",
            data: {'bookId': $("#bookId").val(), 'commentContent': cmtDetail},
            dataType: "json",
            success: function (data) {
                if (data.code == 200) {
                    $('#txtComment').val("");
                    layer.msg('¡Comentario publicado con éxito!', {icon: 1, time: 1500});
                    // 强制页面刷新以显示新评论
                    setTimeout(function() {
                        window.location.reload();
                    }, 1500);
                } else if (data.code == 1001) {
                    //未登录
                    location.href = '/user/login.html?originUrl=' + encodeURIComponent(location.href);
                } else if (data.code == 510) {
                    // 已评论过的错误
                    layer.alert('Ya has comentado');
                } else {
                    layer.alert(data.msg);
                }
            },
            error: function () {
                layer.alert('Error de red');
            }
        });
    },
    GetFavoritesBook: function (BId) {
    },
    GetMoneyFlower: function () {
    },
    AddAgreeTotal: function (AId, objs) {
    },
    RelationBook: function () {
        relationStep++;
        var bListCount = 0;
        var bList = $("#relationBookList div");
        bListCount = bList.length;
        var sStep = 0, eStep = 2;
        if (bListCount > relationStep * 3) {
            sStep = relationStep * 3;
            eStep = sStep + 2;
            if (sStep > bListCount - 1) {
                eStep = bListCount;
            }
        } else {
            relationStep = -1;
        }
        for (var i = 0; i < bListCount; i++) {
            if (i >= sStep && i <= eStep) {
                bList[i].style.display = "";
            } else {
                bList[i].style.display = "none";
            }
        }
    },
    Click: function (bId) {
        //BookDetail.DescriptionMore("");
    },
    ClickChapter: function (bId, cId, isVip) {
        if (isVip == 1) {
            var m = Math.floor(6 * Math.random());
            if (m == 3) {
            }
        } else {
        }
    },
    SetReadFont: function (fonts) {
        var cFont = parseInt($("#cFonts").html());
        fonts = cFont + fonts;
        if (fonts < 8) {
            fonts = 8;
        }
        if (fonts > 48) {
            fonts = 48;
        }
        localStorage.setItem("fonts", fonts);
        $(".readBox").css("font-size", fonts + "px");
        $("#cFonts").html(fonts);
        $("#ChapterBody").attr("class", "article-content font" + fonts);
        BookDetail.reShowCover();
    },
    SetBackUpColor: function (colorNum) {
        localStorage.setItem("colorNum", colorNum);
        document.body.className = 'read_style_' + colorNum;

    },
    SetReadFontFamily: function (fontNum) {
        localStorage.setItem("fontNum", fontNum);
        BookDetail.SetReadFontFamilyClear(fontNum);
    },
    SetReadFontFamilyClear: function (fontNum) {
        $("#setup_font_arial").removeClass("current");
        $("#setup_font_georgia").removeClass("current");
        $("#setup_font_verdana").removeClass("current");
        if (fontNum == 1) {
            $("#setup_font_georgia").addClass("current");
            $(".readBox").css("font-family", "Georgia, serif");
        } else if (fontNum == 2) {
            $("#setup_font_verdana").addClass("current");
            $(".readBox").css("font-family", "Verdana, sans-serif");
        } else {
            $("#setup_font_arial").addClass("current");
            $(".readBox").css("font-family", "Arial, sans-serif");
        }
    },
    GetReadSet: function (bid, cid, preId, nextId, crank) {
        /*$(".nextPageBox .prev,.ico_pagePrev").click(function () {
            if (preId > 0) {
                location.href = '/book/' + bid + '/' + preId + '.html';
            }
            else {
                location.href = '/book/chapterlist-' + bid + '.html';
            }
        });

        $(".nextPageBox .next,.ico_pageNext").click(function () {
            if (nextId > 0) {
                location.href = '/book/' + bid + '/' + nextId + '.html';
            }
            else {
                location.href = '/book/chapterlist-' + bid + '.html';
            }
        });*/
        $(window).bind('keydown',
            function (e) {
                if (e.keyCode == 37) {
                    if (preId > 0) {
                        location.href = '/book/' + bid + '/' + preId + '.html';
                    } else {
                        location.href = '/book/indexList-' + bid + '.html';
                    }
                } else if (e.keyCode == 39) {
                    if (nextId > 0) {
                        location.href = '/book/' + bid + '/' + nextId + '.html';
                    } else {
                        location.href = '/book/indexList-' + bid + '.html';
                    }
                }
            });
        //BookDetail.SetReadHistory(bid, cid, crank);
    },
    SetReadHistory: function (bid, cid, crank) {
        var strHistory = jQuery.cookie("wapviewhistory");
        if (strHistory != null) {
            var r = new RegExp('b' + bid + '\\\|(.*?),', 'g');
            strHistory = strHistory.replace(r, '')
            strHistory = 'b' + bid + '|' + cid + '|' + crank + ',' + strHistory;
            if (strHistory.length > 500) {
                strHistory = strHistory.substring(0, 500);
                strHistory = strHistory.substring(0, strHistory.lastIndexOf(','));
                strHistory = strHistory + ',';
            }
        } else {
            strHistory = 'b' + bid + '|' + cid + '|' + crank + ',';
        }
        jQuery.cookie("wapviewhistory", strHistory, {path: '/', domain: BookDetail.wepDomain, expires: 365});
    },
    formatDate: function (now, types) {
        if (now != null && now != "") {
            var dateN = new Date(+/\d+/.exec(now)[0]);
            var year = dateN.getFullYear();
            var month = dateN.getMonth() + 1;
            var date = dateN.getDate();
            var hour = dateN.getHours();
            var minute = dateN.getMinutes();
            var second = dateN.getSeconds();
            if (typeof (types) != "undefined" && types != null) {
                return year + "-" + month + "-" + date;
            } else if (hour == 0 && minute == 0 && second == 0) {
                return year + "-" + month + "-" + date;
            } else {
                return year + "-" + month + "-" + date + "   " + hour + ":" + minute + ":" + second;
            }
        } else {
            return "";
        }
    },
    SetWholeTip: function () {
        var str = '<li>1、此书为全网优质作品，按照整本定价折扣销售，购买之后可以阅读该书全部章节。</li>';
        str += '<li>2、支付屋币即可阅读收费章节，没有屋币的需要先充值。</li>';
        str += '<li>3、QQ、微信、微博3种账号之间的数据不互通，如果你发现充值成功但没有屋币到账，请切换账号查看是否充到了别的账号中。</li>';
        if ($("#HidIsWholeBook").val() == "1") {
            $(".tip_list").html(str);
        }
    },
    SetDZChapter: function (bId, cId, isDianZan) {
        if (isDianZan == 1) {
            /*是点赞，设置点赞数+1和不可点状态*/
            var dzData = parseInt($("#read_dz_bar a").text()) + 1;
            $("#read_dz_bar").html('<a class="read_dz on" href="javascript:void(0)"><i></i>' + dzData + '</a>');
        }
    }
}
var rand = {};
rand.get = function (begin, end) {
    return Math.floor(Math.random() * (end - begin)) + begin;
}
