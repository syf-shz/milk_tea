// pages/index/index.js
const app = getApp();
const storage = require('../../utils/storage.js');

Page({
  data: {
    // 轮播图
    banners: [],
    
    // 推荐商品
    recommendProducts: [],
    
    // 今日热门
    hotProducts: [],
    
    // 促销活动
    promotions: [],
    
    // 附近门店
    nearbyStore: null,
    
    // 加载状态
    loading: true,
    refreshing: false,
    
    // 用户位置
    userLocation: null,
    
    // 购物车数量
    cartCount: 0,
    cartAnimating: false,
    
    // 可用优惠券数量
    availableCouponCount: 0,
    
    // 滚动位置
    scrollTop: 0
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    // 检查登录状态
    if (!app.globalData.userInfo) {
      this.checkLoginStatus();
    }
    
    // 更新购物车数量
    this.updateCartCount();
  },

  onPullDownRefresh() {
    this.onRefresh();
  },
  
  // 下拉刷新
  onRefresh() {
    this.setData({ refreshing: true });
    this.refreshData();
  },
  
  // 滚动事件
  onScroll(e) {
    this.setData({
      scrollTop: e.detail.scrollTop
    });
  },

  // 加载数据
  async loadData() {
    try {
      this.setData({ loading: true });
      
      // 获取位置信息
      await this.getLocation();
      
      // 并行加载数据
      await Promise.all([
        this.loadBanners(),
        this.loadRecommendProducts(),
        this.loadHotProducts(),
        this.loadPromotions(),
        this.loadNearbyStore()
      ]);
      
    } catch (error) {
      console.error('加载数据失败:', error);
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      });
    } finally {
      this.setData({ 
        loading: false,
        refreshing: false 
      });
      wx.stopPullDownRefresh();
    }
  },

  // 刷新数据
  refreshData() {
    this.setData({ refreshing: true });
    this.loadData();
  },

  // 检查登录状态
  checkLoginStatus() {
    const userInfo = storage.getUserInfo();
    if (!userInfo) {
      setTimeout(() => {
        wx.showModal({
          title: '温馨提示',
          content: '登录后可以享受更多会员权益哦~',
          confirmText: '去登录',
          cancelText: '稍后再说',
          success: (res) => {
            if (res.confirm) {
              wx.navigateTo({
                url: '/pages/login/login'
              });
            }
          }
        });
      }, 1000);
    }
  },

  // 获取位置信息
  async getLocation() {
    return new Promise((resolve, reject) => {
      wx.getLocation({
        type: 'gcj02',
        success: (res) => {
          const location = {
            latitude: res.latitude,
            longitude: res.longitude
          };
          this.setData({ userLocation: location });
          console.log('获取位置成功:', location);
          resolve(location);
        },
        fail: (err) => {
          console.warn('获取位置失败:', err);
          wx.showModal({
            title: '位置权限',
            content: '需要获取您的位置信息来推荐附近门店',
            showCancel: false,
            confirmText: '知道了'
          });
          resolve(null);
        }
      });
    });
  },

  // 加载轮播图数据
  async loadBanners() {
    try {
      // 模拟API调用
      const banners = [
        {
          id: 1,
          image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e',
          url: '/pages/promotion/promotion?id=1',
          title: '新品上市'
        },
        {
          id: 2,
          image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38',
          url: '/pages/promotion/promotion?id=2',
          title: '限时优惠'
        },
        {
          id: 3,
          image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd',
          url: '/pages/product/product?id=3',
          title: '招牌推荐'
        }
      ];
      
      this.setData({ banners });
      
    } catch (error) {
      console.error('加载轮播图失败:', error);
      // 使用默认数据
      this.setData({
        banners: [{
          id: 0,
          image: '/images/banners/default.jpg',
          url: '',
          title: '温馨奶茶小屋'
        }]
      });
    }
  },

  // 加载推荐商品
  async loadRecommendProducts() {
    try {
      // 模拟API调用
      const recommendProducts = [
        {
          id: 'p001',
          name: '珍珠奶茶',
          image: 'https://images.unsplash.com/photo-1567095761054-7a02e69e5c43',
          price: 18.00,
          originalPrice: 20.00,
          description: '经典人气款，Q弹珍珠',
          rating: 4.8,
          isHot: true,
          isNew: false,
          stock: 100,
          sales: 2456
        },
        {
          id: 'p002',
          name: '芝士奶盖红茶',
          image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e',
          price: 22.00,
          originalPrice: 25.00,
          description: '香浓芝士，绵密奶盖',
          rating: 4.9,
          isHot: true,
          isNew: true,
          stock: 80,
          sales: 1890
        },
        {
          id: 'p003',
          name: '满杯水果茶',
          image: 'https://images.unsplash.com/photo-1570598912132-0ba1dc952b7d',
          price: 20.00,
          description: '多种新鲜水果，清爽解渴',
          rating: 4.7,
          isHot: false,
          isNew: true,
          stock: 120,
          sales: 1567
        },
        {
          id: 'p004',
          name: '香草拿铁',
          image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699',
          price: 25.00,
          description: '香草风味，丝滑拿铁',
          rating: 4.6,
          isHot: true,
          isNew: false,
          stock: 60,
          sales: 1345
        }
      ];
      
      this.setData({ recommendProducts });
      
    } catch (error) {
      console.error('加载推荐商品失败:', error);
    }
  },

  // 加载热门商品
  async loadHotProducts() {
    try {
      // 模拟API调用
      const hotProducts = [
        {
          id: 'p001',
          name: '经典珍珠奶茶',
          image: 'https://images.unsplash.com/photo-1567095761054-7a02e69e5c43',
          price: 18.00,
          description: '经典人气款，Q弹珍珠',
          rating: 4.8,
          sales: 2456
        },
        {
          id: 'p002',
          name: '芝士奶盖红茶',
          image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e',
          price: 22.00,
          description: '香浓芝士，绵密奶盖',
          rating: 4.9,
          sales: 1890
        },
        {
          id: 'p005',
          name: '芋泥波波奶茶',
          image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136',
          price: 20.00,
          description: '香糯芋泥，软糯波波',
          rating: 4.7,
          sales: 1789
        },
        {
          id: 'p006',
          name: '杨枝甘露',
          image: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc',
          price: 24.00,
          description: '芒果西柚，清爽香甜',
          rating: 4.8,
          sales: 1654
        }
      ];
      
      this.setData({ hotProducts });
      
    } catch (error) {
      console.error('加载热门商品失败:', error);
    }
  },

  // 加载促销活动
  async loadPromotions() {
    try {
      // 模拟API调用
      const promotions = [
        {
          id: 'promo001',
          tag: '限时',
          title: '第二杯半价',
          description: '分享好友，同享优惠'
        },
        {
          id: 'promo002',
          tag: '会员',
          title: '会员专享日',
          description: '每周三会员8折'
        },
        {
          id: 'promo003',
          tag: '积分',
          title: '积分兑换',
          description: '500积分换任意饮品'
        }
      ];
      
      this.setData({ promotions });
      
    } catch (error) {
      console.error('加载促销活动失败:', error);
    }
  },

  // 加载附近门店
  async loadNearbyStore() {
    try {
      // 模拟API调用
      const nearbyStore = {
        id: 'store001',
        name: '奶茶小屋·中山路店',
        address: '中山路123号',
        distance: '500m',
        businessHours: '9:00-22:00',
        status: 'open',
        statusText: '营业中',
        phone: '13800138000'
      };
      
      this.setData({ nearbyStore });
      
    } catch (error) {
      console.error('加载附近门店失败:', error);
    }
  },

  // 更新购物车数量
  updateCartCount() {
    const cart = storage.getCart() || [];
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    
    // 设置到全局数据
    app.globalData.cartCount = count;
    
    // 如果数量增加，触发动画
    if (count > this.data.cartCount) {
      this.setData({ cartAnimating: true });
      setTimeout(() => {
        this.setData({ cartAnimating: false });
      }, 600);
    }
    
    // 设置到页面数据，用于浮动按钮
    this.setData({ cartCount: count });
    
    return count;
  },
  
  // 跳转到购物车
  goToCart() {
    wx.vibrateShort();
    wx.navigateTo({
      url: '/pages/cart/cart'
    });
  },

  // ========== 修改开始 ==========
  // 跳转到外卖点单 - 优化版
  goToTakeout() {
    console.log('点击外卖点单');
    
    // 检查是否有位置信息
    if (!this.data.userLocation) {
      wx.showModal({
        title: '提示',
        content: '需要获取您的位置信息来提供外卖服务',
        confirmText: '去设置',
        cancelText: '稍后再说',
        success: (res) => {
          if (res.confirm) {
            this.getLocation().then(() => {
              this.goToMenu('takeout');
            });
          }
        }
      });
      return;
    }
    
    // 检查登录状态
    if (!app.globalData.userInfo && !storage.getUserInfo()) {
      wx.showModal({
        title: '登录提示',
        content: '登录后可以保存地址和享受会员优惠',
        confirmText: '去登录',
        cancelText: '直接点单',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login?redirect=/pages/menu/menu?orderType=takeout'
            });
          } else if (res.cancel) {
            this.goToMenu('takeout');
          }
        }
      });
      return;
    }
    
    // 直接跳转到菜单页面
    this.goToMenu('takeout');
  },

  // 跳转到堂食点单 - 优化版
  goToDinein() {
    console.log('点击堂食点单');
    
    // 检查登录状态
    if (!app.globalData.userInfo && !storage.getUserInfo()) {
      wx.showModal({
        title: '登录提示',
        content: '登录后可以享受会员优惠',
        confirmText: '去登录',
        cancelText: '直接点单',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login?redirect=/pages/menu/menu?orderType=dinein'
            });
          } else if (res.cancel) {
            this.goToMenu('dinein');
          }
        }
      });
      return;
    }
    
    // 直接跳转到菜单页面
    this.goToMenu('dinein');
  },

  // 通用的跳转到菜单页面函数
  goToMenu(orderType) {
    // 振动反馈
    wx.vibrateShort();
    
    // 保存订单类型到全局
    app.globalData.orderType = orderType;
    
    // 跳转到菜单页面
    wx.navigateTo({
      url: `/pages/menu/menu?orderType=${orderType}`
    });
  },
  // ========== 修改结束 ==========

  // 跳转到搜索页
  goToSearch() {
    wx.navigateTo({
      url: '/pages/search/search'
    });
  },

  // 跳转到扫码页
  goToScan() {
    wx.scanCode({
      success: (res) => {
        console.log('扫码结果:', res);
        if (res.result) {
          this.handleScanResult(res.result);
        }
      },
      fail: (err) => {
        console.error('扫码失败:', err);
        wx.showToast({
          title: '扫码失败',
          icon: 'none'
        });
      }
    });
  },

  // 处理扫码结果
  handleScanResult(result) {
    try {
      const data = JSON.parse(result);
      
      if (data.type === 'product') {
        wx.navigateTo({
          url: `/pages/product/product?id=${data.id}`
        });
      } else if (data.type === 'promotion') {
        wx.navigateTo({
          url: `/pages/promotion/promotion?id=${data.id}`
        });
      } else if (data.type === 'store') {
        wx.navigateTo({
          url: `/pages/store/store?id=${data.id}`
        });
      }
    } catch (error) {
      wx.showModal({
        title: '扫码结果',
        content: result,
        showCancel: false
      });
    }
  },

  // 点击轮播图
  onBannerTap(e) {
    const url = e.currentTarget.dataset.url;
    if (url) {
      wx.navigateTo({ url });
    }
  },

  // 点击商品
  onProductTap(e) {
    const productId = e.currentTarget.dataset.id;
    if (productId) {
      wx.navigateTo({
        url: `/pages/product/product?id=${productId}`
      });
    }
  },

  // 点击热门商品添加到购物车
  onHotProductAddToCart(e) {
    const productId = e.currentTarget.dataset.id;
    
    // 获取商品信息
    const product = this.data.hotProducts.find(p => p.id === productId) || 
                   this.data.recommendProducts.find(p => p.id === productId);
    if (!product) return;
    
    // 添加到购物车
    const cart = storage.getCart() || [];
    const existingItemIndex = cart.findIndex(item => item.id === productId);
    
    if (existingItemIndex >= 0) {
      cart[existingItemIndex].quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1
      });
    }
    
    storage.saveCart(cart);
    this.updateCartCount();
    
    wx.showToast({
      title: '已加入购物车',
      icon: 'success',
      duration: 1500
    });
    
    wx.vibrateShort();
  },

  // 点击促销活动
  onPromotionTap(e) {
    const promotionId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/promotion/promotion?id=${promotionId}`
    });
  },

  // 点击门店
  onStoreTap(e) {
    const storeId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/store/store?id=${storeId}`
    });
  },

  // 拨打电话
  callStore() {
    const { nearbyStore } = this.data;
    if (nearbyStore && nearbyStore.phone) {
      wx.makePhoneCall({
        phoneNumber: nearbyStore.phone
      });
    }
  },

  // 跳转到推荐页
  goToRecommend() {
    wx.switchTab({
      url: '/pages/order/order'
    });
  },

  // 跳转到热门商品
  goToHot() {
    wx.switchTab({
      url: '/pages/order/order'
    });
  },
  
  goToHotProducts() {
    wx.switchTab({
      url: '/pages/order/order'
    });
  },

  // 跳转到促销活动
  goToPromotions() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  },
  
  // 跳转到门店
  goToStores() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  },

  // 跳转到附近门店
  goToNearbyStores() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  },
  
  // 选择点餐方式
  selectOrderMode(e) {
    const { mode } = e.currentTarget.dataset;
    const app = getApp();
    app.globalData.orderType = mode;
    
    wx.showToast({
      title: mode === 'delivery' ? '已选择外卖配送' : '已选择到店自取',
      icon: 'success'
    });
    
    // 跳转到点单页
    setTimeout(() => {
      wx.switchTab({
        url: '/pages/order/order'
      });
    }, 800);
  },
  
  // 跳转到取餐页
  goToPickup() {
    wx.switchTab({
      url: '/pages/pickup/pickup'
    });
  },
  
  // 跳转到优惠券
  goToCoupon() {
    wx.vibrateShort();
    wx.navigateTo({
      url: '/pages/coupon/coupon'
    });
  },
  
  // 跳转到钱包
  goToWallet() {
    wx.vibrateShort();
    wx.navigateTo({
      url: '/pages/wallet/wallet'
    });
  },
  
  // 跳转到点单
  goToOrder() {
    wx.vibrateShort();
    wx.switchTab({
      url: '/pages/order/order'
    });
  },
  
  // 快速添加
  quickAdd(e) {
    e.stopPropagation();
    const productId = e.currentTarget.dataset.id;
    if (productId) {
      wx.navigateTo({
        url: `/pages/product/product?id=${productId}`
      });
    }
  },

  // 停止事件冒泡
  stopPropagation() {
    // 空函数，用于阻止事件冒泡
  }
});