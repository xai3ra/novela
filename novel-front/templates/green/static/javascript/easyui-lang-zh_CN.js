if ($.fn.pagination){
    $.fn.pagination.defaults.beforePageText = 'Página';
    $.fn.pagination.defaults.afterPageText = 'de {pages}';
    $.fn.pagination.defaults.displayMsg = 'Mostrando {from} a {to} de {total} elementos';
}
if ($.fn.datagrid){
    $.fn.datagrid.defaults.loadMsg = 'Procesando, por favor espere...';
}
if ($.fn.treegrid && $.fn.datagrid){
    $.fn.treegrid.defaults.loadMsg = $.fn.datagrid.defaults.loadMsg;
}
if ($.messager){
    $.messager.defaults.ok = 'Aceptar';
    $.messager.defaults.cancel = 'Cancelar';
}
if ($.fn.validatebox){
    $.fn.validatebox.defaults.missingMessage = 'Este campo es obligatorio';
    $.fn.validatebox.defaults.rules.email.message = 'Por favor, introduzca una dirección de correo electrónico válida';
    $.fn.validatebox.defaults.rules.url.message = 'Por favor, introduzca una URL válida';
    $.fn.validatebox.defaults.rules.length.message = 'Por favor, introduzca un valor entre {0} y {1} caracteres';
    $.fn.validatebox.defaults.rules.remote.message = 'Por favor, corrija este campo';
}
if ($.fn.numberbox){
    $.fn.numberbox.defaults.missingMessage = 'Este campo es obligatorio';
}
if ($.fn.combobox){
    $.fn.combobox.defaults.missingMessage = 'Este campo es obligatorio';
}
if ($.fn.combotree){
    $.fn.combotree.defaults.missingMessage = 'Este campo es obligatorio';
}
if ($.fn.combogrid){
    $.fn.combogrid.defaults.missingMessage = 'Este campo es obligatorio';
}
if ($.fn.calendar){
    $.fn.calendar.defaults.weeks = ['Do','Lu','Ma','Mi','Ju','Vi','Sá'];
    $.fn.calendar.defaults.months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
}
if ($.fn.datebox){
    $.fn.datebox.defaults.currentText = 'Hoy';
    $.fn.datebox.defaults.closeText = 'Cerrar';
    $.fn.datebox.defaults.okText = 'Aceptar';
    $.fn.datebox.defaults.missingMessage = 'Este campo es obligatorio';
    $.fn.datebox.defaults.formatter = function(date){
        var y = date.getFullYear();
        var m = date.getMonth()+1;
        var d = date.getDate();
        return y+'-'+(m<10?('0'+m):m)+'-'+(d<10?('0'+d):d);
    };
    $.fn.datebox.defaults.parser = function(s){
        if (!s) return new Date();
        var ss = s.split('-');
        var y = parseInt(ss[0],10);
        var m = parseInt(ss[1],10);
        var d = parseInt(ss[2],10);
        if (!isNaN(y) && !isNaN(m) && !isNaN(d)){
            return new Date(y,m-1,d);
        } else {
            return new Date();
        }
    };
}
if ($.fn.datetimebox && $.fn.datebox){
    $.extend($.fn.datetimebox.defaults,{
        currentText: $.fn.datebox.defaults.currentText,
        closeText: $.fn.datebox.defaults.closeText,
        okText: $.fn.datebox.defaults.okText,
        missingMessage: $.fn.datebox.defaults.missingMessage
    });
}
