// pages/points/points.js
const app = getApp();

Page({
  data: {
    // 用户积分
    userPoints: 0,
    
    // 积分商品分类
    categories: [
      { id: 'all', name: '全部' },
      { id: 'drink', name: '饮品' },
      { id: 'coupon', name: '优惠券' },
      { id: 'gift', name: '周边' }
    ],
    activeCategoryId: 'all',
    
    // 积分商品列表
    productList: [],
    
    // 兑换记录
    exchangeRecords: [],
    
    // 显示兑换记录
    showRecords: false,
    
    loading: false
  },

  onLoad() {
    this.loadUserPoints();
    this.loadProducts();
  },

  onShow() {
    this.loadUserPoints();
  },

  onPullDownRefresh() {
    this.loadProducts();
    wx.stopPullDownRefresh();
  },

  // 加载用户积分
  loadUserPoints() {
    const points = app.globalData.userPoints || 1250;
    this.setData({ userPoints: points });
  },

  // 加载积分商品
  loadProducts() {
    this.setData({ loading: true });
    
    // 模拟数据
    const products = [
      {
        id: 'p001',
        name: '珍珠奶茶兑换券',
        image: 'https://images.unsplash.com/photo-1567095761054-7a02e69e5c43?w=400',
        points: 200,
        stock: 50,
        category: 'drink',
        description: '可兑换任意口味珍珠奶茶一杯'
      },
      {
        id: 'p002',
        name: '满30减5优惠券',
        image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400',
        points: 100,
        stock: 100,
        category: 'coupon',
        description: '全场通用，满30元减5元'
      },
      {
        id: 'p003',
        name: '品牌帆布袋',
        image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400',
        points: 500,
        stock: 20,
        category: 'gift',
        description: '环保帆布袋，时尚又实用'
      },
      {
        id: 'p004',
        name: '芝士奶盖兑换券',
        image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400',
        points: 250,
        stock: 30,
        category: 'drink',
        description: '可兑换芝士奶盖系列饮品'
      },
      {
        id: 'p005',
        name: '8折优惠券',
        image: 'https://images.unsplash.com/photo-1578775887804-699de7086ff9?w=400',
        points: 150,
        stock: 80,
        category: 'coupon',
        description: '全场8折，最高优惠15元'
      },
      {
        id: 'p006',
        name: '品牌保温杯',
        image: 'https://images.unsplash.com/photo-1558857563-b322d0427955?w=400',
        points: 800,
        stock: 15,
        category: 'gift',
        description: '304不锈钢保温杯'
      }
    ];
    
    this.setData({ 
      productList: products,
      loading: false 
    });
  },

  // 切换分类
  selectCategory(e) {
    const { id } = e.currentTarget.dataset;
    this.setData({ activeCategoryId: id });
  },

  // 兑换商品
  exchangeProduct(e) {
    const { id } = e.currentTarget.dataset;
    const product = this.data.productList.find(p => p.id === id);
    
    if (!product) return;
    
    if (this.data.userPoints < product.points) {
      wx.showToast({
        title: '积分不足',
        icon: 'none'
      });
      return;
    }
    
    if (product.stock <= 0) {
      wx.showToast({
        title: '库存不足',
        icon: 'none'
      });
      return;
    }
    
    wx.showModal({
      title: '确认兑换',
      content: `确定花费${product.points}积分兑换${product.name}吗？`,
      success: (res) => {
        if (res.confirm) {
          this.doExchange(product);
        }
      }
    });
  },

  // 执行兑换
  doExchange(product) {
    // 扣除积分
    const newPoints = this.data.userPoints - product.points;
    app.globalData.userPoints = newPoints;
    
    // 减少库存
    const products = this.data.productList.map(p => {
      if (p.id === product.id) {
        return { ...p, stock: p.stock - 1 };
      }
      return p;
    });
    
    this.setData({
      userPoints: newPoints,
      productList: products
    });
    
    wx.showToast({
      title: '兑换成功',
      icon: 'success'
    });
    
    // 震动反馈
    wx.vibrateShort();
  },

  // 显示兑换记录
  toggleRecords() {
    this.setData({ showRecords: !this.data.showRecords });
  },

  // 关闭记录
  hideRecords() {
    this.setData({ showRecords: false });
  },

  // 跳转到积分规则
  goToRules() {
    wx.showModal({
      title: '积分规则',
      content: '1. 每消费1元获得1积分\n2. 每日签到可获得10积分\n3. 完成订单评价可获得20积分\n4. 积分可用于兑换商品',
      showCancel: false
    });
  }
});
