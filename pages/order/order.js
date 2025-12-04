Page({
  data: {
    // 轮播图图片
    banners: [
      '/images/banners/default.jpg',
      '/images/banners/default1.jpg',
      '/images/banners/default2.jpg',
      '/images/banners/default3.jpg'
    ],
    
    // 九个分类
    categories: [
      { id: 1, name: '经典奶茶', icon: 'icon-naili', description: '经典口味，醇厚香甜' },
      { id: 2, name: '果茶系列', icon: 'icon-guozhi', description: '新鲜水果，清爽可口' },
      { id: 3, name: '咖啡系列', icon: 'icon-kafei', description: '现磨咖啡，香醇浓郁' },
      { id: 4, name: '芝士奶盖', icon: 'icon-naigai', description: '浓郁芝士，丝滑口感' },
      { id: 5, name: '冰沙系列', icon: 'icon-bingsha', description: '冰爽口感，夏日必备' },
      { id: 6, name: '鲜榨果汁', icon: 'icon-xianzhaguozhi', description: '新鲜现榨，营养健康' },
      { id: 7, name: '季节限定', icon: 'icon-xianliang', description: '应季新品，限时供应' },
      { id: 8, name: '养生系列', icon: 'icon-yangsheng', description: '养生配方，健康之选' },
      { id: 9, name: '甜品小食', icon: 'icon-tianpin', description: '精致甜点，完美搭配' }
    ],
    
    // 当前选中的分类
    activeCategoryId: 1,
    activeCategory: null,
    
    // 商品列表
    displayProducts: [],
    
    // 搜索相关
    searchKeyword: '',
    
    // 购物车
    cartCount: 0,
    cartTotal: 0,
    
    // 收藏商品
    favorites: [],
    
    // 弹窗相关
    showAddModal: false,
    selectedProduct: null,
    selectedSpec: '标准杯',
    selectedTemp: '常温',
    selectedSugar: '正常糖',
    quantity: 1,
    
    // 选择项
    tempOptions: ['热饮', '常温', '少冰', '去冰', '正常冰'],
    sugarOptions: ['无糖', '三分糖', '五分糖', '七分糖', '正常糖'],
    
    // 加载状态
    loading: false,
    hasMore: true,
    pageSize: 10,
    currentPage: 1
  },

  onLoad: function(options) {
    // 初始化第一个分类
    const firstCategory = this.data.categories[0];
    this.setData({
      activeCategory: firstCategory
    });
    
    // 加载收藏数据
    this.loadFavorites();
    
    // 加载购物车数据
    this.loadCartData();
    
    // 加载第一个分类的商品
    this.loadProducts(1);
  },

  onShow: function() {
    // 页面显示时更新数据
    this.loadCartData();
    this.loadFavorites();
  },

  // 加载收藏数据
  loadFavorites: function() {
    try {
      const favorites = wx.getStorageSync('favorites') || [];
      this.setData({ favorites });
    } catch (e) {
      console.log('加载收藏数据失败', e);
    }
  },

  // 加载购物车数据
  loadCartData: function() {
    try {
      const cartData = wx.getStorageSync('cartData') || { 
        items: [], 
        count: 0, 
        total: 0 
      };
      
      this.setData({
        cartCount: cartData.count,
        cartTotal: cartData.total
      });
    } catch (e) {
      console.log('加载购物车数据失败', e);
    }
  },

  // 选择分类
  selectCategory: function(e) {
    const categoryId = e.currentTarget.dataset.id;
    const category = this.data.categories.find(c => c.id === categoryId);
    
    this.setData({
      activeCategoryId: categoryId,
      activeCategory: category,
      displayProducts: [],
      currentPage: 1,
      searchKeyword: ''
    });
    
    // 加载新分类的商品
    this.loadProducts(categoryId);
  },

  // 加载商品
  loadProducts: function(categoryId) {
    this.setData({ loading: true });
    
    // 模拟数据加载
    setTimeout(() => {
      const mockProducts = this.generateMockProducts(categoryId, this.data.currentPage);
      
      // 设置收藏状态
      const productsWithFavorite = mockProducts.map(product => ({
        ...product,
        isFavorite: this.data.favorites.includes(product.id)
      }));
      
      this.setData({
        displayProducts: productsWithFavorite,
        loading: false,
        hasMore: productsWithFavorite.length >= this.data.pageSize
      });
    }, 500);
  },

  // 生成模拟商品数据
  generateMockProducts: function(categoryId, page) {
    // 模拟商品数据
    const products = [
      {
        name: '经典珍珠奶茶',
        price: 18.00,
        image: 'https://via.placeholder.com/200x200/FFE082/333?text=奶茶1',
        description: '经典配方，珍珠Q弹，茶香浓郁',
        isHot: true,
        isNew: false,
        hasDiscount: false,
        rating: 4.8,
        sales: 1250,
        specs: ['标准杯', '大杯']
      },
      {
        name: '布丁奶茶',
        price: 20.00,
        image: 'https://via.placeholder.com/200x200/FFD54F/333?text=奶茶2',
        description: '丝滑布丁，奶香浓郁，甜而不腻',
        isHot: false,
        isNew: true,
        hasDiscount: true,
        originalPrice: 25.00,
        rating: 4.5,
        sales: 890,
        specs: ['标准杯', '大杯']
      },
      {
        name: '芋圆波波奶茶',
        price: 22.00,
        image: 'https://via.placeholder.com/200x200/FFB74D/333?text=奶茶3',
        description: '手工芋圆，软糯香甜，口感丰富',
        isHot: true,
        isNew: false,
        hasDiscount: false,
        rating: 4.9,
        sales: 1560,
        specs: ['标准杯', '大杯']
      },
      {
        name: '椰果奶茶',
        price: 19.00,
        image: 'https://via.placeholder.com/200x200/FF9800/333?text=奶茶4',
        description: '椰果爽口，奶茶丝滑，夏日优选',
        isHot: false,
        isNew: false,
        hasDiscount: true,
        originalPrice: 22.00,
        rating: 4.3,
        sales: 760,
        specs: ['标准杯', '大杯']
      },
      {
        name: '红豆奶茶',
        price: 17.00,
        image: 'https://via.placeholder.com/200x200/FF5722/333?text=奶茶5',
        description: '红豆软糯，甜度适中，营养健康',
        isHot: false,
        isNew: true,
        hasDiscount: false,
        rating: 4.4,
        sales: 420,
        specs: ['标准杯', '大杯']
      }
    ];
    
    return products.map((product, index) => ({
      id: categoryId * 100 + index + 1,
      ...product
    }));
  },

  // 切换收藏状态
  toggleFavorite: function(e) {
    e.stopPropagation();
    const productId = e.currentTarget.dataset.id;
    let favorites = [...this.data.favorites];
    
    if (favorites.includes(productId)) {
      // 取消收藏
      favorites = favorites.filter(id => id !== productId);
      wx.showToast({
        title: '已取消收藏',
        icon: 'success',
        duration: 1500
      });
    } else {
      // 添加收藏
      favorites.push(productId);
      wx.showToast({
        title: '已添加收藏',
        icon: 'success',
        duration: 1500
      });
    }
    
    // 更新收藏数据
    wx.setStorageSync('favorites', favorites);
    this.setData({ favorites });
    
    // 更新商品列表中的收藏状态
    const updatedProducts = this.data.displayProducts.map(product => ({
      ...product,
      isFavorite: favorites.includes(product.id)
    }));
    
    this.setData({
      displayProducts: updatedProducts
    });
  },

  // 弹窗中的收藏切换
  toggleModalFavorite: function() {
    const productId = this.data.selectedProduct.id;
    let favorites = [...this.data.favorites];
    
    if (favorites.includes(productId)) {
      // 取消收藏
      favorites = favorites.filter(id => id !== productId);
    } else {
      // 添加收藏
      favorites.push(productId);
    }
    
    // 更新收藏数据
    wx.setStorageSync('favorites', favorites);
    this.setData({ favorites });
    
    // 更新弹窗中商品的收藏状态
    const updatedSelectedProduct = {
      ...this.data.selectedProduct,
      isFavorite: favorites.includes(productId)
    };
    
    this.setData({
      selectedProduct: updatedSelectedProduct
    });
    
    // 更新商品列表中的收藏状态
    const updatedProducts = this.data.displayProducts.map(product => 
      product.id === productId ? updatedSelectedProduct : product
    );
    
    this.setData({
      displayProducts: updatedProducts
    });
  },

  // 搜索相关
  onKeywordInput: function(e) {
    this.setData({
      searchKeyword: e.detail.value
    });
  },

  onSearch: function() {
    const keyword = this.data.searchKeyword.trim();
    if (keyword) {
      // 执行搜索
      this.searchProducts(keyword);
    }
  },

  clearKeyword: function() {
    this.setData({
      searchKeyword: ''
    });
    
    // 恢复当前分类的商品
    this.loadProducts(this.data.activeCategoryId);
  },

  searchProducts: function(keyword) {
    this.setData({ loading: true });
    
    // 模拟搜索
    setTimeout(() => {
      const mockProducts = this.generateMockProducts(this.data.activeCategoryId, 1);
      const filteredProducts = mockProducts.filter(product => 
        product.name.includes(keyword) || 
        product.description.includes(keyword)
      );
      
      // 设置收藏状态
      const productsWithFavorite = filteredProducts.map(product => ({
        ...product,
        isFavorite: this.data.favorites.includes(product.id)
      }));
      
      this.setData({
        displayProducts: productsWithFavorite,
        loading: false,
        hasMore: false
      });
    }, 500);
  },

  // 商品点击
  onProductTap: function(e) {
    const productId = e.currentTarget.dataset.id;
    const product = this.data.displayProducts.find(p => p.id === productId);
    
    if (product) {
      this.setData({
        showAddModal: true,
        selectedProduct: product,
        selectedSpec: product.specs ? product.specs[0] : '标准杯',
        selectedTemp: '常温',
        selectedSugar: '正常糖',
        quantity: 1
      });
    }
  },

  // 添加到购物车
  onAddToCart: function(e) {
    e.stopPropagation();
    const productId = e.currentTarget.dataset.id;
    const product = this.data.displayProducts.find(p => p.id === productId);
    
    if (product) {
      this.setData({
        showAddModal: true,
        selectedProduct: product,
        selectedSpec: product.specs ? product.specs[0] : '标准杯',
        selectedTemp: '常温',
        selectedSugar: '正常糖',
        quantity: 1
      });
    }
  },

  // 立即购买
  onBuyNow: function(e) {
    e.stopPropagation();
    const productId = e.currentTarget.dataset.id;
    const product = this.data.displayProducts.find(p => p.id === productId);
    
    if (product) {
      // 直接跳转到订单确认页面
      wx.navigateTo({
        url: `/pages/order/confirm?id=${productId}`
      });
    }
  },

  // 选择规格
  selectSpec: function(e) {
    const spec = e.currentTarget.dataset.spec;
    this.setData({
      selectedSpec: spec
    });
  },

  // 选择温度
  selectTemp: function(e) {
    const temp = e.currentTarget.dataset.temp;
    this.setData({
      selectedTemp: temp
    });
  },

  // 选择甜度
  selectSugar: function(e) {
    const sugar = e.currentTarget.dataset.sugar;
    this.setData({
      selectedSugar: sugar
    });
  },

  // 数量操作
  increaseQuantity: function() {
    this.setData({
      quantity: this.data.quantity + 1
    });
  },

  decreaseQuantity: function() {
    if (this.data.quantity > 1) {
      this.setData({
        quantity: this.data.quantity - 1
      });
    }
  },

  // 确认加入购物车
  confirmAddToCart: function() {
    const { selectedProduct, quantity, selectedSpec, selectedTemp, selectedSugar } = this.data;
    
    // 创建购物车项目
    const cartItem = {
      id: selectedProduct.id,
      name: selectedProduct.name,
      price: selectedProduct.price,
      image: selectedProduct.image,
      quantity: quantity,
      spec: selectedSpec,
      temperature: selectedTemp,
      sugar: selectedSugar
    };
    
    // 保存到购物车
    this.saveToCart(cartItem);
    
    // 关闭弹窗
    this.setData({
      showAddModal: false
    });
    
    // 显示成功提示
    wx.showToast({
      title: '已加入购物车',
      icon: 'success',
      duration: 2000
    });
  },

  // 保存到购物车
  saveToCart: function(cartItem) {
    try {
      // 从缓存获取现有购物车数据
      const cartData = wx.getStorageSync('cartData') || { 
        items: [], 
        count: 0, 
        total: 0 
      };
      
      // 检查是否已存在相同商品
      const existingItemIndex = cartData.items.findIndex(item => 
        item.id === cartItem.id && 
        item.spec === cartItem.spec &&
        item.temperature === cartItem.temperature &&
        item.sugar === cartItem.sugar
      );
      
      if (existingItemIndex > -1) {
        // 如果存在，增加数量
        cartData.items[existingItemIndex].quantity += cartItem.quantity;
      } else {
        // 如果不存在，添加新项目
        cartData.items.push(cartItem);
      }
      
      // 重新计算总数量和总价
      cartData.count = cartData.items.reduce((total, item) => total + item.quantity, 0);
      cartData.total = cartData.items.reduce((total, item) => 
        total + (item.price * item.quantity), 0
      );
      
      // 保存到缓存
      wx.setStorageSync('cartData', cartData);
      
      // 更新页面数据
      this.setData({
        cartCount: cartData.count,
        cartTotal: parseFloat(cartData.total.toFixed(2))
      });
      
    } catch (e) {
      console.log('保存购物车失败', e);
      wx.showToast({
        title: '添加失败',
        icon: 'error'
      });
    }
  },

  // 隐藏弹窗
  hideAddModal: function() {
    this.setData({
      showAddModal: false
    });
  },

  // 跳转到购物车
  goToCart: function() {
    wx.switchTab({
      url: '/pages/cart/cart'
    });
  },

  // 上拉加载更多
  loadMoreProducts: function() {
    if (this.data.hasMore && !this.data.loading) {
      this.setData({ 
        currentPage: this.data.currentPage + 1,
        loading: true
      });
      
      // 模拟加载更多数据
      setTimeout(() => {
        const newProducts = this.generateMockProducts(this.data.activeCategoryId, this.data.currentPage);
        const productsWithFavorite = newProducts.map(product => ({
          ...product,
          isFavorite: this.data.favorites.includes(product.id)
        }));
        
        const allProducts = [...this.data.displayProducts, ...productsWithFavorite];
        
        this.setData({
          displayProducts: allProducts,
          loading: false,
          hasMore: newProducts.length >= 5
        });
      }, 800);
    }
  }
});