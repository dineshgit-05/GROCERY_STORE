$(document).ready(function() {
  $("#placeOrderBtn").on("click", function(e) {
    e.preventDefault();
    $("#orderForm")[0].reset();
    loadProductsForOrder();
    $("#orderModal").modal("show");
  });

  $("#addOrderItem").on("click", function() {
    var newItem = $('.order-item').first().clone();
    newItem.find('input').val('');
    newItem.find('select').val('');
    newItem.find('.product-qty').val('1');
    $('#orderItems').append(newItem);
    
    $.get('/getProducts', function(products) {
      var options = '<option value="">Select Product</option>';
      $.each(products, function(index, product) {
        options += '<option value="' + product.product_id + '" data-price="' + product.price_per_unit + '">' + product.name + '</option>';
      });
      newItem.find('.product-select').html(options);
    });
  });

  $(document).on('click', '.remove-item', function() {
    if ($('.order-item').length > 1) {
      $(this).closest('.order-item').remove();
      calculateGrandTotal();
    }
  });

  $(document).on('change', '.product-select', function() {
    var selectedOption = $(this).find('option:selected');
    var price = selectedOption.data('price') || 0;
    $(this).closest('.order-item').find('.product-price').val(price);
    calculateItemTotal($(this).closest('.order-item'));
  });

  $(document).on('input', '.product-qty', function() {
    calculateItemTotal($(this).closest('.order-item'));
  });

  $("#saveOrder").on("click", function() {
    var grandTotal = parseFloat($('#grandTotal').val()) || 0;
    var now = new Date();
    var mysqlDateTime = now.getFullYear() + '-' + 
        String(now.getMonth() + 1).padStart(2, '0') + '-' + 
        String(now.getDate()).padStart(2, '0') + ' ' + 
        String(now.getHours()).padStart(2, '0') + ':' + 
        String(now.getMinutes()).padStart(2, '0') + ':' + 
        String(now.getSeconds()).padStart(2, '0');
        
    var orderData = {
      CUSTOMER_NAME: $("#customerName").val(),
      TOTAL: grandTotal,
      DATETIME: mysqlDateTime,
      order_details: []
    };

    $('.order-item').each(function() {
      var productId = $(this).find('.product-select').val();
      var quantity = $(this).find('.product-qty').val();
      var total = $(this).find('.item-total').val();
      
      if (productId && quantity) {
        orderData.order_details.push({
          PRODUCT_ID: parseInt(productId),
          QUANTITY: parseFloat(quantity),
          TOTAL_PRICE: parseFloat(total)
        });
      }
    });

    if (orderData.CUSTOMER_NAME && orderData.order_details.length > 0) {
      var formData = new FormData();
      formData.append('data', JSON.stringify(orderData));
      
      $.ajax({
        url: '/insertorder',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function(response) {
          if (response.success) {
            showBill(response.order_id, orderData);
            $("#orderModal").modal("hide");
          } else {
            alert('Error: ' + response.error);
          }
        },
        error: function(xhr, status, error) {
          alert('Error saving order: ' + error);
        }
      });
    } else {
      alert('Please fill all required fields');
    }
  });
});

function loadProductsForOrder() {
  $.get('/getProducts', function(products) {
    var options = '<option value="">Select Product</option>';
    $.each(products, function(index, product) {
      options += '<option value="' + product.product_id + '" data-price="' + product.price_per_unit + '">' + product.name + '</option>';
    });
    $('.product-select').html(options);
  });
}

function calculateItemTotal(item) {
  var price = parseFloat(item.find('.product-price').val()) || 0;
  var qty = parseFloat(item.find('.product-qty').val()) || 0;
  var total = price * qty;
  item.find('.item-total').val(total.toFixed(2));
  calculateGrandTotal();
}

function calculateGrandTotal() {
  var grandTotal = 0;
  $('.item-total').each(function() {
    grandTotal += parseFloat($(this).val()) || 0;
  });
  $('#grandTotal').val(grandTotal.toFixed(2));
}

function showBill(orderId, orderData) {
  $('#billOrderId').text('#' + orderId);
  $('#billCustomer').text(orderData.CUSTOMER_NAME);
  $('#billDate').text(new Date().toLocaleString());
  $('#billGrandTotal').text(orderData.TOTAL.toFixed(2));
  
  var billItemsHtml = '';
  $('.order-item').each(function() {
    var productName = $(this).find('.product-select option:selected').text();
    var price = $(this).find('.product-price').val();
    var qty = $(this).find('.product-qty').val();
    var total = $(this).find('.item-total').val();
    
    if (productName && productName !== 'Select Product') {
      billItemsHtml += '<tr>' +
        '<td>' + productName + '</td>' +
        '<td>$' + parseFloat(price).toFixed(2) + '</td>' +
        '<td>' + qty + '</td>' +
        '<td>$' + parseFloat(total).toFixed(2) + '</td>' +
        '</tr>';
    }
  });
  
  $('#billItems').html(billItemsHtml);
  $('#billModal').modal('show');
}

function printBill() {
  var printContent = document.getElementById('billModal').querySelector('.modal-content').innerHTML;
  var printWindow = window.open('', '', 'height=600,width=800');
  printWindow.document.write('<html><head><title>Bill</title>');
  printWindow.document.write('<style>body{font-family:Arial;margin:20px}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{border:1px solid #ddd;padding:8px;text-align:left}th{background-color:#f2f2f2}.text-center{text-align:center}.text-right{text-align:right}.modal-header,.modal-footer{display:none}</style>');
  printWindow.document.write('</head><body>' + printContent + '</body></html>');
  printWindow.document.close();
  printWindow.print();
}