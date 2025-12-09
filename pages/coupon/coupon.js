// pages/coupon/coupon.js
const app = getApp();

Page({
  data: {
    tabs: [
      { key: 'available', name: '可使用' },
      { key: 'used', name: '已使用' },
      { key: 'expired', name: '已过期' }
    ],
    activeTab: 'available',
    
    coupons: [],
    loading: false
  },

  onLoad() {
    this.loadCoupons();
  },

  onShow() {
    this.loadCoupons();
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeTab: tab });
    this.loadCoupons();
  },

  async loadCoupons() {
    this.setData({ loading: true });
    
    // 模拟数据
    const mockCoupons = {
      available: [
        {
          id: 'coupon_001',
          name: '满30减5',
          type: 'full_reduce',
          value: 5,
          minAmount: 30,
          expireTime: '2024-12-31 23:59:59',
          description: '全场通用'
        },
        {
          id: 'coupon_002',
          name: '满50减10',
          type: 'full_reduce',
          value: 10,
          minAmount: 50,
          expireTime: '2024-12-25 23:59:59',
          description: '仅限茶饮类'
        }
      ],
      used: [],
      expired: []
    };
    
    this.setData({
      coupons: mockCoupons[this.data.activeTab] || [],
      loading: false
    });
  },

  useCoupon(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/order/order?couponId=${id}`
    });
  }
});
