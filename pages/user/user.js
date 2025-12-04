// pages/user/user.js
const app = getApp();
const storage = require('../../utils/storage.js');

Page({
  data: {
    // 用户信息
    userInfo: null,
    
    // 订单状态
    orderStatus: [
      { type: 'pending_pay', icon: 'icon-pending', label: '待付款', count: 0 },
      { type: 'pending_ship', icon: 'icon-delivery', label: '待使用', count: 0 },
      { type: 'pending_receive', icon: 'icon-receive', label: '待取餐', count: 0 },
      { type: 'pending_comment', icon: 'icon-comment', label: '待评价', count: 0 },
      { type: 'completed', icon: 'icon-completed', label: '已完成', count: 0 }
    ],
    
    // 资产列表
    assets: [
      { id: 1, type: 'balance', name: '余额', icon: 'icon-wallet', value: '0.00', bgColor: '#36CFC9' },
      { id: 2, type: 'coupon', name: '优惠券', icon: 'icon-coupon', value: '0', bgColor: '#FF6B6B' },
      { id: 3, type: 'points', name: '积分', icon: 'icon-points', value: '0', bgColor: '#FFA940' },
      { id: 4, type: 'gift', name: '礼品卡', icon: 'icon-gift', value: '0', bgColor: '#73D13D' }
    ],
    
    // 常用功能
    functions: [
      { id: 1, name: '地址管理', icon: 'icon-address', color: '#36CFC9', url: '/pages/address/address' },
      { id: 2, name: '我的收藏', icon: 'icon-heart', color: '#FF6B6B', url: '/pages/favorite/favorite' },
      { id: 3, name: '购买记录', icon: 'icon-history', color: '#FFA940', url: '/pages/history/history' },
      { id: 4, name: '客服中心', icon: 'icon-service', color: '#73D13D', url: '' },
      { id: 5, name: '关于我们', icon: 'icon-info', color: '#597EF7', url: '/pages/about/about' },
      { id: 6, name: '设置', icon: 'icon-settings', color: '#9254DE', url: '/pages/settings/settings' }
    ]
  },

  onLoad() {
    this.loadUserData();
  },

  onShow() {
    this.checkLoginStatus();
    this.loadUserData();
  },

  onPullDownRefresh() {
    this.loadUserData();
    wx.stopPullDownRefresh();
  },

  // 检查登录状态
  checkLoginStatus() {
    const token = storage.getStorage('token');
    if (!token) {
      // 未登录，跳转到登录页
      wx.showModal({
        title: '温馨提示',
        content: '请先登录以查看个人中心',
        confirmText: '去登录',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login'
            });
          }
        }
      });
    }
  },

  // 加载用户数据
  async loadUserData() {
    try {
      // 从本地存储获取用户信息
      const userInfo = storage.getUserInfo();
      const token = storage.getStorage('token');
      
      if (!token || !userInfo) {
        // 未登录状态
        this.setData({
          userInfo: null
        });
        return;
      }
      
      // 模拟API调用获取完整用户信息
      const fullUserInfo = await this.mockGetUserInfo(userInfo.id);
      
      // 更新订单状态数量
      const orderStatus = await this.getOrderStatusCounts();
      
      // 更新资产数据
      const assets = this.updateAssetsData(fullUserInfo);
      
      this.setData({
        userInfo: fullUserInfo,
        orderStatus,
        assets
      });
      
      // 更新全局用户信息
      app.globalData.userInfo = fullUserInfo;
      
    } catch (error) {
      console.error('加载用户数据失败:', error);
    }
  },

  // 模拟获取用户信息
  async mockGetUserInfo(userId) {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // 模拟用户数据
    return {
      id: userId,
      nickname: '奶茶爱好者',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616c113a1c4',
      phone: '138****5678',
      email: 'milktea@example.com',
      level: 'gold',
      levelName: '黄金会员',
      points: 1250,
      balance: 86.50,
      couponCount: 3,
      growthValue: 500,
      nextLevelPoints: 2000,
      memberCard: {
        cardNo: 'MT20230001',
        status: 'active',
        expireDate: '2024-12-31'
      },
      birthday: '2000-01-01',
      gender: 1,
      createdAt: '2023-01-01'
    };
  },

  // 获取订单状态数量
  async getOrderStatusCounts() {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 200));
    
    return [
      { type: 'pending_pay', icon: 'icon-pending', label: '待付款', count: 1 },
      { type: 'pending_ship', icon: 'icon-delivery', label: '待使用', count: 2 },
      { type: 'pending_receive', icon: 'icon-receive', label: '待取餐', count: 0 },
      { type: 'pending_comment', icon: 'icon-comment', label: '待评价', count: 1 },
      { type: 'completed', icon: 'icon-completed', label: '已完成', count: 8 }
    ];
  },

  // 更新资产数据
  updateAssetsData(userInfo) {
    return [
      { id: 1, type: 'balance', name: '余额', icon: 'icon-wallet', value: userInfo.balance.toFixed(2), bgColor: '#36CFC9' },
      { id: 2, type: 'coupon', name: '优惠券', icon: 'icon-coupon', value: userInfo.couponCount, bgColor: '#FF6B6B' },
      { id: 3, type: 'points', name: '积分', icon: 'icon-points', value: userInfo.points, bgColor: '#FFA940' },
      { id: 4, type: 'gift', name: '礼品卡', icon: 'icon-gift', value: '2', bgColor: '#73D13D' }
    ];
  },

  // 跳转到用户资料页
  goToUserProfile() {
    const { userInfo } = this.data;
    if (!userInfo) {
      wx.navigateTo({
        url: '/pages/login/login'
      });
      return;
    }
    
    wx.navigateTo({
      url: '/pages/profile/profile'
    });
  },

  // 跳转到钱包页
  goToWallet() {
    this.checkLoginBeforeAction(() => {
      wx.navigateTo({
        url: '/pages/wallet/wallet'
      });
    });
  },

  // 跳转到优惠券页
  goToCoupons() {
    this.checkLoginBeforeAction(() => {
      wx.navigateTo({
        url: '/pages/coupon/coupon'
      });
    });
  },

  // 跳转到积分页
  goToPoints() {
    this.checkLoginBeforeAction(() => {
      wx.navigateTo({
        url: '/pages/points/points'
      });
    });
  },

  // 跳转到订单列表
  goToOrders() {
    this.checkLoginBeforeAction(() => {
      wx.navigateTo({
        url: '/pages/order/list'
      });
    });
  },

  // 跳转到指定类型订单列表
  goToOrderList(e) {
    const type = e.currentTarget.dataset.type;
    this.checkLoginBeforeAction(() => {
      wx.navigateTo({
        url: `/pages/order/list?type=${type}`
      });
    });
  },

  // 跳转到资产页
  goToAsset(e) {
    const type = e.currentTarget.dataset.type;
    this.checkLoginBeforeAction(() => {
      switch (type) {
        case 'balance':
          this.goToWallet();
          break;
        case 'coupon':
          this.goToCoupons();
          break;
        case 'points':
          this.goToPoints();
          break;
        case 'gift':
          wx.navigateTo({
            url: '/pages/gift/gift'
          });
          break;
      }
    });
  },

  // 跳转到功能页
  goToFunction(e) {
    const url = e.currentTarget.dataset.url;
    if (!url) return;
    
    this.checkLoginBeforeAction(() => {
      wx.navigateTo({
        url
      });
    });
  },

  // 跳转到邀请页
  goToInvite() {
    this.checkLoginBeforeAction(() => {
      wx.navigateTo({
        url: '/pages/invite/invite'
      });
    });
  },

  // 跳转到设置页
  goToSettings() {
    this.checkLoginBeforeAction(() => {
      wx.navigateTo({
        url: '/pages/settings/settings'
      });
    });
  },

  // 拨打电话
  makePhoneCall() {
    wx.makePhoneCall({
      phoneNumber: '400-123-4567'
    });
  },

  // 检查登录状态后再执行操作
  checkLoginBeforeAction(callback) {
    const { userInfo } = this.data;
    if (!userInfo) {
      wx.showModal({
        title: '温馨提示',
        content: '请先登录',
        confirmText: '去登录',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login'
            });
          }
        }
      });
      return;
    }
    
    callback();
  }
});