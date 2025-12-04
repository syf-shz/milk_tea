// app.js
App({
  onLaunch: function () {
    // 小程序启动时执行
    console.log('小程序启动');
    
    // 检查并初始化本地存储
    this.checkStorage();
  },
  
  checkStorage: function() {
    // 检查购物车数据是否存在
    if (!wx.getStorageSync('cartData')) {
      wx.setStorageSync('cartData', {
        items: [],
        count: 0,
        total: 0
      });
    }
    
    // 检查收藏数据是否存在
    if (!wx.getStorageSync('favorites')) {
      wx.setStorageSync('favorites', []);
    }
  },
  
  globalData: {
    userInfo: null,
    cartCount: 0,
    cartTotal: 0,
    favorites: []
  }
});