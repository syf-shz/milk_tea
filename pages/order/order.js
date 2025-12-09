// pages/order/order.js
const app = getApp();
const storage = require('../../utils/storage.js');

Page({
  data: {
    // 分类列表
    categories: [
      { id: 1, name: '经典奶茶', icon: '🧋' },
      { id: 2, name: '果茶系列', icon: '🍹' },
      { id: 3, name: '咖啡系列', icon: '☕' },
      { id: 4, name: '芝士奶盖', icon: '🧀' },
      { id: 5, name: '冰沙系列', icon: '🍦' },
      { id: 6, name: '鲜榨果汁', icon: '🥤' },
      { id: 7, name: '季节限定', icon: '⭐' },
      { id: 8, name: '养生系列', icon: '🌿' },
      { id: 9, name: '甜品小食', icon: '🍰' }
    ],
    
    // 当前选中的分类
    activeCategoryId: 1,
    
    // 商品列表
    productList: [],
    
    // 搜索关键词
    searchKeyword: '',
    searchTimer: null,
    
    // 购物车数量
    cartCount: 0,
    cartAnimating: false,
    
    // 加载状态
    loading: false,
    
    // 自定义弹窗
    showCustomModal: false,
    selectedProduct: null,
    customizations: {
      size: '中杯',
      temperature: '常温',
      sweetness: '正常糖',
      ice: '正常冰',
      toppings: []
    },
    quantity: 1,
    totalPrice: 0,
    
    // 可选项
    sizeOptions: ['小杯', '中杯', '大杯'],
    temperatureOptions: ['热饮', '常温', '冷饮'],
    sweetnessOptions: ['无糖', '三分糖', '五分糖', '七分糖', '正常糖'],
    iceOptions: ['去冰', '少冰', '正常冰', '多冰'],
    toppingOptions: [
      { id: 1, name: '珍珠', price: 3 },
      { id: 2, name: '椰果', price: 3 },
      { id: 3, name: '布丁', price: 4 },
      { id: 4, name: '芋圆', price: 4 },
      { id: 5, name: '仙草', price: 3 }
    ]
  },

  onLoad(options) {
    this.loadProducts();
    this.updateCartCount();
    this.loadFavorites();
  },

  onShow() {
    this.updateCartCount();
    this.loadFavorites();
  },

  // 更新购物车数量
  updateCartCount() {
    const cart = storage.getCart();
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    // 如果数量增加，触发动画
    if (count > this.data.cartCount) {
      this.setData({ cartAnimating: true });
      setTimeout(() => {
        this.setData({ cartAnimating: false });
      }, 600);
    }
    
    this.setData({ cartCount: count });
  },

  // 切换分类
  selectCategory(e) {
    const id = e.currentTarget.dataset.id;
    wx.vibrateShort();
    this.setData({ 
      activeCategoryId: id,
      searchKeyword: ''
    });
    this.loadProducts();
  },

  // 加载商品列表
  loadProducts() {
    this.setData({ loading: true });
    
    const { activeCategoryId } = this.data;
    
    // 模拟API数据
    setTimeout(() => {
      const products = this.getMockProducts(activeCategoryId);
      this.setData({ 
        productList: products,
        loading: false 
      });
    }, 300);
  },

  // 获取模拟商品数据
  getMockProducts(categoryId) {
    const baseProducts = [
      {
        id: `${categoryId}_001`,
        name: '珍珠奶茶',
        image: 'https://images.unsplash.com/photo-1567095761054-7a02e69e5c43?w=400',
        price: 18,
        originalPrice: null,
        description: '经典人气款，Q弹珍珠配香浓奶茶',
        hot: true,
        sales: 2345
      },
      {
        id: `${categoryId}_002`,
        name: '芝士奶盖茶',
        image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400',
        price: 22,
        originalPrice: 25,
        description: '浓郁芝士奶盖，清新茶底',
        hot: false,
        sales: 1876
      },
      {
        id: `${categoryId}_003`,
        name: '烧仙草奶茶',
        image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400',
        price: 20,
        originalPrice: null,
        description: '清凉仙草，夏日必备',
        hot: true,
        sales: 1654
      },
      {
        id: `${categoryId}_004`,
        name: '芋圆波波奶茶',
        image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400',
        price: 23,
        originalPrice: null,
        description: 'Q弹芋圆，双倍快乐',
        hot: false,
        sales: 1234
      },
      {
        id: `${categoryId}_005`,
        name: '红豆奶茶',
        image: 'https://images.unsplash.com/photo-1578775887804-699de7086ff9?w=400',
        price: 19,
        originalPrice: 21,
        description: '软糯红豆，营养美味',
        hot: false,
        sales: 987
      },
      {
        id: `${categoryId}_006`,
        name: '布丁奶茶',
        image: 'https://images.unsplash.com/photo-1558857563-b322d0427955?w=400',
        price: 20,
        originalPrice: null,
        description: '嫩滑布丁，香甜可口',
        hot: false,
        sales: 856
      }
    ];
    
    return baseProducts;
  },

  // 加载收藏列表
  loadFavorites() {
    const favorites = wx.getStorageSync('favorites') || [];
    const favoriteIds = favorites.map(f => f.id);
    
    // 更新商品列表的收藏状态
    const productList = this.data.productList.map(product => ({
      ...product,
      isFavorite: favoriteIds.includes(product.id)
    }));
    
    this.setData({ productList });
  },

  // 切换收藏状态
  toggleFavorite(e) {
    e.stopPropagation();
    const { id } = e.currentTarget.dataset;
    const product = this.data.productList.find(p => p.id === id);
    
    if (!product) return;
    
    let favorites = wx.getStorageSync('favorites') || [];
    const index = favorites.findIndex(f => f.id === id);
    
    if (index > -1) {
      // 取消收藏
      favorites.splice(index, 1);
      wx.showToast({
        title: '已取消收藏',
        icon: 'success'
      });
    } else {
      // 添加收藏
      favorites.push({
        id: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        description: product.description,
        sales: product.sales
      });
      wx.showToast({
        title: '收藏成功',
        icon: 'success'
      });
      wx.vibrateShort();
    }
    
    wx.setStorageSync('favorites', favorites);
    this.loadFavorites();
  },

  // 执行搜索
  onSearch() {
    const { searchKeyword } = this.data;
    if (!searchKeyword.trim()) return;
    
    wx.vibrateShort();
    wx.navigateTo({
      url: `/pages/search/search?keyword=${searchKeyword}`
    });
  },
  
  // 搜索输入（防抖）
  onSearchInput(e) {
    const value = e.detail.value;
    this.setData({ searchKeyword: value });
    
    // 清除之前的定时器
    if (this.data.searchTimer) {
      clearTimeout(this.data.searchTimer);
    }
    
    // 设置新的定时器（500ms防抖）
    const timer = setTimeout(() => {
      if (value.trim()) {
        this.performSearch(value);
      }
    }, 500);
    
    this.setData({ searchTimer: timer });
  },
  
  // 执行搜索
  performSearch(keyword) {
    console.log('搜索:', keyword);
    // 这里可以添加实际搜索逻辑
  },
  
  // 清除搜索
  clearSearch() {
    this.setData({ searchKeyword: '' });
    if (this.data.searchTimer) {
      clearTimeout(this.data.searchTimer);
    }
  },
  
  // 加载更多
  loadMore() {
    console.log('加载更多');
    // 这里可以添加分页加载逻辑
  },

  // 点击商品
  onProductTap(e) {
    const { id } = e.currentTarget.dataset;
    const product = this.data.productList.find(p => p.id === id);
    
    if (product) {
      wx.vibrateShort();
      this.setData({
        showCustomModal: true,
        selectedProduct: product,
        quantity: 1,
        customizations: {
          size: '中杯',
          temperature: '常温',
          sweetness: '正常糖',
          ice: '正常冰',
          toppings: []
        }
      });
      this.calculateTotalPrice();
    }
  },

  // 选择杯型
  selectSize(e) {
    const { size } = e.currentTarget.dataset;
    wx.vibrateShort();
    this.setData({
      'customizations.size': size
    });
    this.calculateTotalPrice();
  },

  // 选择温度
  selectTemperature(e) {
    const { temp } = e.currentTarget.dataset;
    wx.vibrateShort();
    this.setData({
      'customizations.temperature': temp
    });
    this.calculateTotalPrice();
  },

  // 选择甜度
  selectSweetness(e) {
    const { sweet } = e.currentTarget.dataset;
    wx.vibrateShort();
    this.setData({
      'customizations.sweetness': sweet
    });
    this.calculateTotalPrice();
  },

  // 选择冰度
  selectIce(e) {
    const { ice } = e.currentTarget.dataset;
    wx.vibrateShort();
    this.setData({
      'customizations.ice': ice
    });
    this.calculateTotalPrice();
  },

  // 切换加料
  toggleTopping(e) {
    const { id } = e.currentTarget.dataset;
    const toppings = [...this.data.customizations.toppings];
    const index = toppings.indexOf(id);
    
    wx.vibrateShort();
    
    if (index > -1) {
      toppings.splice(index, 1);
    } else {
      toppings.push(id);
    }
    
    this.setData({
      'customizations.toppings': toppings
    });
    this.calculateTotalPrice();
  },

  // 增加数量
  increaseQuantity() {
    wx.vibrateShort();
    this.setData({ quantity: this.data.quantity + 1 });
    this.calculateTotalPrice();
  },

  // 减少数量
  decreaseQuantity() {
    if (this.data.quantity > 1) {
      wx.vibrateShort();
      this.setData({ quantity: this.data.quantity - 1 });
      this.calculateTotalPrice();
    }
  },
  
  // 计算总价
  calculateTotalPrice() {
    const { selectedProduct, quantity, customizations, toppingOptions } = this.data;
    if (!selectedProduct) return;
    
    // 计算加料价格
    let toppingPrice = 0;
    customizations.toppings.forEach(id => {
      const topping = toppingOptions.find(t => t.id === id);
      if (topping) toppingPrice += topping.price;
    });
    
    const totalPrice = ((selectedProduct.price + toppingPrice) * quantity).toFixed(2);
    this.setData({ totalPrice });
  },

  // 确认加入购物车
  confirmAddToCart() {
    const { selectedProduct, quantity, customizations, toppingOptions, totalPrice } = this.data;
    
    // 计算加料价格
    let toppingPrice = 0;
    customizations.toppings.forEach(id => {
      const topping = toppingOptions.find(t => t.id === id);
      if (topping) toppingPrice += topping.price;
    });
    
    // 创建购物车项
    const cartItem = {
      id: `${selectedProduct.id}_${Date.now()}`,
      productId: selectedProduct.id,
      name: selectedProduct.name,
      image: selectedProduct.image,
      price: selectedProduct.price,
      quantity: quantity,
      customizations: {
        ...customizations,
        toppingNames: customizations.toppings.map(id => {
          const t = toppingOptions.find(item => item.id === id);
          return t ? t.name : '';
        }).filter(Boolean)
      },
      subtotal: parseFloat(totalPrice)
    };
    
    // 保存到购物车
    const cart = storage.getCart();
    cart.push(cartItem);
    storage.saveCart(cart);
    
    wx.vibrateShort();
    wx.showToast({
      title: '已加入购物车',
      icon: 'success'
    });
    
    this.setData({ showCustomModal: false });
    this.updateCartCount();
  },
  
  // 阻止触摸移动
  preventTouchMove() {
    return false;
  },

  // 关闭弹窗
  hideModal() {
    this.setData({ showCustomModal: false });
  },

  // 跳转到购物车
  goToCart() {
    wx.vibrateShort();
    wx.navigateTo({
      url: '/pages/cart/cart'
    });
  }
});