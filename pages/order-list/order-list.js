// pages/order-list/order-list.js
const app = getApp();
const util = require('../../utils/util.js');

Page({
  data: {
    // 标签页
    tabs: [
      { key: 'all', name: '全部' },
      { key: 'pending', name: '待支付' },
      { key: 'processing', name: '制作中' },
      { key: 'completed', name: '已完成' }
    ],
    activeTab: 'all',
    
    // 订单列表
    orders: [],
    
    // 分页
    page: 1,
    pageSize: 10,
    hasMore: true,
    
    // 加载状态
    loading: false,
    refreshing: false
  },

  onLoad(options) {
    if (options.status) {
      this.setData({ activeTab: options.status });
    }
    this.loadOrders();
  },

  onShow() {
    // 每次显示时刷新列表
    this.refreshOrders();
  },

  onPullDownRefresh() {
    this.refreshOrders();
  },

  onReachBottom() {
    this.loadMore();
  },

  // 切换标签
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      activeTab: tab,
      orders: [],
      page: 1,
      hasMore: true
    });
    this.loadOrders();
  },

  // 加载订单
  async loadOrders() {
    if (this.data.loading) return;
    
    this.setData({ loading: true });
    
    try {
      const { activeTab, page, pageSize } = this.data;
      const orders = await this.mockGetOrders(activeTab, page, pageSize);
      
      this.setData({
        orders: page === 1 ? orders : [...this.data.orders, ...orders],
        hasMore: orders.length >= pageSize,
        loading: false,
        refreshing: false
      });
      
      wx.stopPullDownRefresh();
      
    } catch (error) {
      console.error('加载订单失败:', error);
      this.setData({ loading: false, refreshing: false });
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 刷新订单
  refreshOrders() {
    this.setData({
      page: 1,
      orders: [],
      hasMore: true,
      refreshing: true
    });
    this.loadOrders();
  },

  // 加载更多
  loadMore() {
    if (!this.data.hasMore || this.data.loading) return;
    
    this.setData({
      page: this.data.page + 1
    });
    this.loadOrders();
  },

  // 模拟获取订单数据
  async mockGetOrders(status, page, pageSize) {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const allOrders = [
      {
        id: 'order_001',
        orderNo: 'MT20231201001',
        status: 'pending_payment',
        statusText: '待支付',
        createTime: '2023-12-01 14:30',
        totalAmount: 68.50,
        items: [
          {
            id: 'p001',
            name: '经典珍珠奶茶',
            image: 'https://images.unsplash.com/photo-1567095761054-7a02e69e5c43',
            price: 18.00,
            quantity: 2
          },
          {
            id: 'p002',
            name: '芝士奶盖红茶',
            image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e',
            price: 22.00,
            quantity: 1
          }
        ],
        deliveryType: 'delivery',
        pickupCode: null
      },
      {
        id: 'order_002',
        orderNo: 'MT20231130089',
        status: 'processing',
        statusText: '制作中',
        createTime: '2023-11-30 16:20',
        totalAmount: 42.00,
        items: [
          {
            id: 'p003',
            name: '满杯水果茶',
            image: 'https://images.unsplash.com/photo-1570598912132-0ba1dc952b7d',
            price: 20.00,
            quantity: 2
          }
        ],
        deliveryType: 'pickup',
        pickupCode: 'A123'
      },
      {
        id: 'order_003',
        orderNo: 'MT20231129055',
        status: 'completed',
        statusText: '已完成',
        createTime: '2023-11-29 10:15',
        totalAmount: 25.00,
        items: [
          {
            id: 'p004',
            name: '香草拿铁',
            image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699',
            price: 25.00,
            quantity: 1
          }
        ],
        deliveryType: 'delivery',
        pickupCode: null,
        canReview: true
      }
    ];
    
    // 根据状态筛选
    let filteredOrders = allOrders;
    if (status !== 'all') {
      const statusMap = {
        'pending': 'pending_payment',
        'processing': 'processing',
        'completed': 'completed'
      };
      filteredOrders = allOrders.filter(order => order.status === statusMap[status]);
    }
    
    return filteredOrders;
  },

  // 跳转到订单详情
  goToOrderDetail(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/order-detail/order-detail?id=${orderId}`
    });
  },

  // 继续支付
  payOrder(e) {
    e.stopPropagation();
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/payment/payment?orderId=${orderId}`
    });
  },

  // 取消订单
  cancelOrder(e) {
    e.stopPropagation();
    const orderId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '取消订单',
      content: '确定要取消该订单吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            // 模拟取消订单
            await new Promise(resolve => setTimeout(resolve, 500));
            
            wx.showToast({
              title: '订单已取消',
              icon: 'success'
            });
            
            // 刷新列表
            this.refreshOrders();
            
          } catch (error) {
            wx.showToast({
              title: '取消失败',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 催单
  remindOrder(e) {
    e.stopPropagation();
    const orderId = e.currentTarget.dataset.id;
    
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
  confirmOrder(e) {
    e.stopPropagation();
    const orderId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认收货',
      content: '确认已收到商品吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            // 模拟确认收货
            await new Promise(resolve => setTimeout(resolve, 500));
            
            wx.showToast({
              title: '已确认收货',
              icon: 'success'
            });
            
            // 刷新列表
            this.refreshOrders();
            
          } catch (error) {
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
  reviewOrder(e) {
    e.stopPropagation();
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/review/review?orderId=${orderId}`
    });
  },

  // 再来一单
  reorder(e) {
    e.stopPropagation();
    const orderId = e.currentTarget.dataset.id;
    const order = this.data.orders.find(o => o.id === orderId);
    
    if (!order) return;
    
    // 将订单商品添加到购物车
    const storage = require('../../utils/storage.js');
    let cart = storage.getCart();
    
    order.items.forEach(item => {
      const existingIndex = cart.findIndex(c => c.id === item.id);
      if (existingIndex >= 0) {
        cart[existingIndex].quantity += item.quantity;
      } else {
        cart.push({
          id: item.id,
          name: item.name,
          image: item.image,
          price: item.price,
          quantity: item.quantity
        });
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
  contactService(e) {
    e.stopPropagation();
    wx.makePhoneCall({
      phoneNumber: '400-123-4567'
    });
  }
});
