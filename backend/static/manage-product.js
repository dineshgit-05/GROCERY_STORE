
$(document).ready(function() {
    // Attach Save Product handler only once
    $("#saveProduct").off("click").on("click", function (e) {
        e.preventDefault();
        var requestPayload = {
            product_name: $("#name").val(),
            uom_id: $("#uoms").val(),
            price_per_unit: $("#price").val()
        };
        callApi("POST", productSaveApiUrl, requestPayload, function(response) {
            if (response && response.success) {
                $("#productModal").modal("hide");
                loadProducts();
            } else {
                alert("Failed to add product");
            }
        });
    });
});

// Helper to reload products table
function loadProducts() {
    $.get(productListApiUrl, function (response) {
        if(response) {
            var table = '';
            $.each(response, function(index, product) {
                table += '<tr data-id="'+ product.product_id +'" data-name="'+ product.name +'" data-unit="'+ product.uom_id +'" data-price="'+ product.price_per_unit +'">' +
                    '<td>'+ product.name +'</td>'+ '<td>'+ product.uom_name +'</td>'+ '<td>'+ product.price_per_unit +'</td>'+ '<td><span class="btn btn-xs btn-danger delete-product">Delete</span></td></tr>';
            });
            $("#productTable").find('tbody').empty().html(table);
        }
    });
}

// Initial load
$(document).ready(function() {
    loadProducts();
});
// Step 1: Open modal on Add New Product button click
$(document).ready(function() {
    $("#addProductBtn").on("click", function() {
        // Reset form fields
        $("#productForm")[0].reset();
        $("#id").val('0');
        $("#productModal .modal-title").text('Add New Product');
        $("#productModal").modal("show");
    });
});
// Define API URLs for backend endpoints
var productListApiUrl = '/getProducts';
var productSaveApiUrl = '/addProduct'; // You need to implement this endpoint in Flask
var productDeleteApiUrl = '/deleteProduct'; // You need to implement this endpoint in Flask
var uomListApiUrl = '/getUoms'; // You need to implement this endpoint in Flask

var productModal = $("#productModal");
    $(function () {

        //JSON data by API call
        $.get(productListApiUrl, function (response) {
            if(response) {
                var table = '';
                $.each(response, function(index, product) {
                    table += '<tr data-id="'+ product.product_id +'" data-name="'+ product.name +'" data-unit="'+ product.uom_id +'" data-price="'+ product.price_per_unit +'">' +
                        '<td>'+ product.name +'</td>'+
                        '<td>'+ product.uom_name +'</td>'+
                        '<td>'+ product.price_per_unit +'</td>'+
                        '<td><span class="btn btn-xs btn-danger delete-product">Delete</span></td></tr>';
                });
                $("table").find('tbody').empty().html(table);
            }
        });
    });

    // Save Product
    $("#saveProduct").on("click", function () {
        // If we found id value in form then update product detail
        var data = $("#productForm").serializeArray();
        var requestPayload = {
            product_name: null,
            uom_id: null,
            price_per_unit: null
        };
        for (var i=0;i<data.length;++i) {
            var element = data[i];
            switch(element.name) {
                case 'name':
                    requestPayload.product_name = element.value;
                    break;
                case 'uoms':
                    requestPayload.uom_id = element.value;
                    break;
                case 'price':
                    requestPayload.price_per_unit = element.value;
                    break;
            }
        }
        callApi("POST", productSaveApiUrl, {
            'data': JSON.stringify(requestPayload)
        });
    });

    $(document).on("click", ".delete-product", function (){
        var tr = $(this).closest('tr');
        var data = {
            product_id : tr.data('id')
        };
        var isDelete = confirm("Are you sure to delete "+ tr.data('name') +" item?");
        if (isDelete) {
            callApi("POST", productDeleteApiUrl, data);
        }
    });

    productModal.on('hide.bs.modal', function(){
        $("#id").val('0');
        $("#name, #unit, #price").val('');
        productModal.find('.modal-title').text('Add New Product');
    });

    productModal.on('show.bs.modal', function(){
        //JSON data by API call
        $.get(uomListApiUrl, function (response) {
            if(response) {
                var options = '<option value="">--Select--</option>';
                $.each(response, function(index, uom) {
                    options += '<option value="'+ uom.uom_id +'">'+ uom.uom_name +'</option>';
                });
                $("#uoms").empty().html(options);
            }
        });
    });
    function callApi(method, url, data, callback) {
    $.ajax({
        url: url,
        type: method,
        data: data,
        contentType: 'application/json',
        success: function(response) {
            if (callback) callback(response);
            // Optionally refresh the product list after delete/add
            if (url === productDeleteApiUrl || url === productSaveApiUrl) {
                location.reload(); // or call your function to refresh the table
            }
        },
        error: function(xhr) {
            alert('API error: ' + (xhr.responseJSON ? xhr.responseJSON.error : xhr.statusText));
        }
    });
}
function callApi(method, url, data, callback) {
    $.ajax({
        url: url,
        type: method,
        data: JSON.stringify(data),
        contentType: 'application/json',
        success: function(response) {
            if (callback) callback(response);
            // Optionally refresh the product list after delete/add
            if (url === productDeleteApiUrl || url === productSaveApiUrl) {
                location.reload(); // or call your function to refresh the table
            }
        },
        error: function(xhr) {
            alert('API error: ' + (xhr.responseJSON ? xhr.responseJSON.error : xhr.statusText));
        }
    });
}
$("#saveProduct").on("click", function () {
    var requestPayload = {
        product_name: $("#name").val(),
        uom_id: $("#uoms").val(),
        price_per_unit: $("#price").val()
    };
    callApi("POST", productSaveApiUrl, requestPayload);
});