// pages/order-detail/order-detail.js
const app = getApp();
const util = require('../../utils/util.js');

Page({
  data: {
    orderId: '',
    order: null,
    loading: true,
    
    // 订单状态流程
    statusSteps: [],
    currentStep: 0
  },

  onLoad(options) {
    const orderId = options.id;
    if (orderId) {
      this.setData({ orderId });
      this.loadOrderDetail();
    }
  },

  onShow() {
    // 每次显示时刷新订单状态
    if (this.data.orderId) {
      this.loadOrderDetail();
    }
  },

  onPullDownRefresh() {
    this.loadOrderDetail();
  },

  // 加载订单详情
  async loadOrderDetail() {
    try {
      this.setData({ loading: true });
      
      // 模拟获取订单详情
      const order = await this.mockGetOrderDetail(this.data.orderId);
      
      // 生成状态流程
      const statusSteps = this.generateStatusSteps(order);
      const currentStep = this.getCurrentStep(order.status);
      
      this.setData({
        order,
        statusSteps,
        currentStep,
        loading: false
      });
      
      wx.stopPullDownRefresh();
      
    } catch (error) {
      console.error('加载订单详情失败:', error);
      this.setData({ loading: false });
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 模拟获取订单详情
  async mockGetOrderDetail(orderId) {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      id: orderId,
      orderNo: 'MT20231201001',
      status: 'processing',
      statusText: '制作中',
      createTime: '2023-12-01 14:30:00',
      payTime: '2023-12-01 14:31:00',
      deliveryType: 'pickup',
      pickupCode: 'A123',
      totalAmount: 68.50,
      subtotal: 58.00,
      deliveryFee: 5.00,
      packagingFee: 1.50,
      couponDiscount: 5.00,
      pointsDiscount: 1.00,
      items: [
        {
          id: 'item_001',
          productId: 'p001',
          name: '经典珍珠奶茶',
          image: 'https://images.unsplash.com/photo-1567095761054-7a02e69e5c43',
          price: 18.00,
          quantity: 2,
          customizations: {
            sweetness: '五分糖',
            temperature: '少冰',
            toppings: ['珍珠', '椰果']
          },
          subtotal: 40.00
        },
        {
          id: 'item_002',
          productId: 'p002',
          name: '芝士奶盖红茶',
          image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e',
          price: 22.00,
          quantity: 1,
          customizations: {
            sweetness: '七分糖',
            temperature: '去冰',
            toppings: []
          },
          subtotal: 22.00
        }
      ],
      store: {
        id: 'store_001',
        name: '奶茶小屋·中山路店',
        address: '中山路123号',
        phone: '13800138000',
        businessHours: '9:00-22:00'
      },
      address: null,
      paymentMethod: 'wechat',
      paymentMethodText: '微信支付',
      remark: '少冰,请尽快制作',
      tablewareCount: 2,
      estimatedTime: '2023-12-01 15:00:00',
      canCancel: false,
      canPay: false,
      canRemind: true,
      canConfirm: false,
      canReview: false
    };
  },

  // 生成状态步骤
  generateStatusSteps(order) {
    if (order.deliveryType === 'delivery') {
      return [
        { key: 'created', title: '订单已提交', time: order.createTime },
        { key: 'paid', title: '支付成功', time: order.payTime },
        { key: 'processing', title: '商家制作中', time: '' },
        { key: 'delivering', title: '配送中', time: '' },
        { key: 'completed', title: '订单完成', time: '' }
      ];
    } else {
      return [
        { key: 'created', title: '订单已提交', time: order.createTime },
        { key: 'paid', title: '支付成功', time: order.payTime },
        { key: 'processing', title: '商家制作中', time: '' },
        { key: 'ready', title: '已备餐', time: '' },
        { key: 'completed', title: '已取餐', time: '' }
      ];
    }
  },

  // 获取当前步骤
  getCurrentStep(status) {
    const stepMap = {
      'pending_payment': 0,
      'paid': 1,
      'processing': 2,
      'ready': 3,
      'delivering': 3,
      'completed': 4
    };
    return stepMap[status] || 0;
  },

  // 复制订单号
  copyOrderNo() {
    wx.setClipboardData({
      data: this.data.order.orderNo,
      success: () => {
        wx.showToast({
          title: '已复制',
          icon: 'success'
        });
      }
    });
  },

  // 复制取餐码
  copyPickupCode() {
    wx.setClipboardData({
      data: this.data.order.pickupCode,
      success: () => {
        wx.showToast({
          title: '已复制',
          icon: 'success'
        });
      }
    });
  },

  // 拨打电话
  callStore() {
    wx.makePhoneCall({
      phoneNumber: this.data.order.store.phone
    });
  },

  // 查看门店
  goToStore() {
    wx.navigateTo({
      url: `/pages/store/detail?id=${this.data.order.store.id}`
    });
  },

  // 继续支付
  payOrder() {
    wx.navigateTo({
      url: `/pages/payment/payment?orderId=${this.data.orderId}`
    });
  },

  // 取消订单
  cancelOrder() {
    wx.showActionSheet({
      itemList: ['不想要了', '信息填写错误', '重复下单', '其他原因'],
      success: async (res) => {
        const reasons = ['不想要了', '信息填写错误', '重复下单', '其他原因'];
        const reason = reasons[res.tapIndex];
        
        try {
          wx.showLoading({ title: '取消中...' });
          
          // 模拟取消订单
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          wx.hideLoading();
          wx.showToast({
            title: '订单已取消',
            icon: 'success',
            duration: 1500
          });
          
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
          
        } catch (error) {
          wx.hideLoading();
          wx.showToast({
            title: '取消失败',
            icon: 'none'
          });
        }
      }
    });
  },

  // 催单
  remindOrder() {
    wx.showLoading({ title: '催单中...' });
    
    setTimeout(() => {
      wx.hideLoading();
      wx.showToast({
        title: '已提醒商家尽快制作',
        icon: 'success'
      });
    }, 1000);
  },

  // 确认收货
  confirmOrder() {
    wx.showModal({
      title: '确认收货',
      content: '确认已收到商品吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            wx.showLoading({ title: '确认中...' });
            
            // 模拟确认收货
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            wx.hideLoading();
            wx.showToast({
              title: '已确认收货',
              icon: 'success'
            });
            
            // 刷新订单
            this.loadOrderDetail();
            
          } catch (error) {
            wx.hideLoading();
            wx.showToast({
              title: '操作失败',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 去评价
  reviewOrder() {
    wx.navigateTo({
      url: `/pages/review/review?orderId=${this.data.orderId}`
    });
  },

  // 再来一单
  reorder() {
    const storage = require('../../utils/storage.js');
    let cart = storage.getCart();
    
    this.data.order.items.forEach(item => {
      const cartItem = {
        id: item.productId,
        name: item.name,
        image: item.image,
        price: item.price,
        quantity: item.quantity,
        customizations: item.customizations
      };
      
      const existingIndex = cart.findIndex(c => c.id === item.productId);
      if (existingIndex >= 0) {
        cart[existingIndex].quantity += item.quantity;
      } else {
        cart.push(cartItem);
      }
    });
    
    storage.saveCart(cart);
    app.updateCartCount();
    
    wx.showToast({
      title: '已添加到购物车',
      icon: 'success',
      duration: 1500
    });
    
    setTimeout(() => {
      wx.switchTab({
        url: '/pages/cart/cart'
      });
    }, 1500);
  },

  // 联系客服
  contactService() {
    wx.makePhoneCall({
      phoneNumber: '400-123-4567'
    });
  }
});
