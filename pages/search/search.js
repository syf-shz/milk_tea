// pages/search/search.js
const app = getApp();
const storage = require('../../utils/storage.js');

Page({
  data: {
    // 搜索关键词
    searchKeyword: '',
    
    // 是否显示搜索结果
    showResults: false,
    
    // 是否显示搜索建议
    showSuggest: false,
    
    // 是否自动聚焦输入框
    autoFocus: false,
    
    // 搜索历史
    searchHistory: [],
    
    // 热门搜索
    hotKeywords: [],
    
    // 搜索建议
    searchSuggest: [],
    
    // 搜索结果
    searchResults: [],
    
    // 筛选后的结果
    filteredResults: [],
    
    // 排序方式
    sortBy: 'default', // default, sales, price_asc, price_desc
    
    // 分类筛选
    categories: [],
    activeCategory: '',
    
    // 是否显示筛选条件
    showFilters: false,
    
    // 加载状态
    loading: false
  },

  onLoad(options) {
    // 检查是否有初始关键词
    if (options.keyword) {
      this.setData({
        searchKeyword: options.keyword,
        autoFocus: true
      });
      this.search();
    }
    
    this.loadSearchData();
  },

  onShow() {
    // 加载搜索历史
    this.loadSearchHistory();
  },

  // 加载搜索相关数据
  loadSearchData() {
    this.loadSearchHistory();
    this.loadHotKeywords();
    this.loadCategories();
  },

  // 加载搜索历史
  loadSearchHistory() {
    const history = storage.getSearchHistory();
    this.setData({ searchHistory: history });
  },

  // 加载热门搜索
  loadHotKeywords() {
    // 模拟热门搜索数据
    const hotKeywords = [
      { word: '珍珠奶茶', count: 1256, type: 'hot' },
      { word: '芝士奶盖', count: 896, type: 'hot' },
      { word: '水果茶', count: 745, type: 'hot' },
      { word: '拿铁咖啡', count: 632, type: 'new' },
      { word: '芋泥波波', count: 521, type: 'new' },
      { word: '冰淇淋', count: 487, type: 'hot' },
      { word: '抹茶', count: 412, type: 'hot' },
      { word: '巧克力', count: 389, type: 'hot' }
    ];
    
    this.setData({ hotKeywords });
  },

  // 加载分类
  loadCategories() {
    // 模拟分类数据
    const categories = [
      { id: 'c001', name: '奶茶系列', count: 15 },
      { id: 'c002', name: '鲜果茶', count: 12 },
      { id: 'c003', name: '咖啡系列', count: 10 },
      { id: 'c004', name: '冰淇淋', count: 8 },
      { id: 'c005', name: '小食甜点', count: 20 },
      { id: 'c006', name: '季节限定', count: 6 }
    ];
    
    this.setData({ categories });
  },

  // 关键词输入
  onKeywordInput(e) {
    const keyword = e.detail.value.trim();
    this.setData({
      searchKeyword: keyword,
      showSuggest: keyword.length > 0
    });
    
    // 显示搜索建议
    if (keyword.length > 0) {
      this.loadSearchSuggest(keyword);
    }
  },

  // 清空关键词
  clearKeyword() {
    this.setData({
      searchKeyword: '',
      showSuggest: false,
      showResults: false
    });
  },

  // 搜索
  onSearch(e) {
    const keyword = this.data.searchKeyword.trim();
    if (!keyword) {
      wx.showToast({
        title: '请输入搜索关键词',
        icon: 'none'
      });
      return;
    }
    
    this.search();
  },

  // 执行搜索
  async search() {
    const keyword = this.data.searchKeyword.trim();
    
    if (!keyword) return;
    
    // 保存搜索历史
    storage.addSearchHistory(keyword);
    this.loadSearchHistory();
    
    this.setLoading(true);
    
    try {
      // 模拟API调用搜索商品
      const results = await this.mockSearchProducts(keyword);
      
      this.setData({
        searchResults: results,
        filteredResults: results,
        showResults: true,
        showSuggest: false,
        activeCategory: '',
        sortBy: 'default',
        showFilters: results.length > 0
      });
      
    } catch (error) {
      console.error('搜索失败:', error);
      wx.showToast({
        title: '搜索失败，请重试',
        icon: 'none'
      });
    } finally {
      this.setLoading(false);
    }
  },

  // 模拟搜索商品
  async mockSearchProducts(keyword) {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // 模拟商品数据
    const allProducts = [
      {
        id: 'p001',
        name: '经典珍珠奶茶',
        image: 'https://images.unsplash.com/photo-1567095761054-7a02e69e5c43',
        price: 18.00,
        originalPrice: 20.00,
        description: '经典人气款，Q弹珍珠',
        rating: 4.8,
        sales: 2456,
        stock: 100,
        isHot: true,
        category: 'c001'
      },
      {
        id: 'p002',
        name: '芝士奶盖红茶',
        image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e',
        price: 22.00,
        originalPrice: 25.00,
        description: '香浓芝士，绵密奶盖',
        rating: 4.9,
        sales: 1890,
        stock: 80,
        isHot: true,
        category: 'c001'
      },
      {
        id: 'p003',
        name: '满杯水果茶',
        image: 'https://images.unsplash.com/photo-1570598912132-0ba1dc952b7d',
        price: 20.00,
        description: '多种新鲜水果，清爽解渴',
        rating: 4.7,
        sales: 1567,
        stock: 120,
        isNew: true,
        category: 'c002'
      },
      {
        id: 'p004',
        name: '香草拿铁',
        image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699',
        price: 25.00,
        description: '香草风味，丝滑拿铁',
        rating: 4.6,
        sales: 1345,
        stock: 60,
        isHot: true,
        category: 'c003'
      },
      {
        id: 'p005',
        name: '芋泥波波奶茶',
        image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136',
        price: 20.00,
        description: '香糯芋泥，软糯波波',
        rating: 4.7,
        sales: 1789,
        stock: 90,
        category: 'c001'
      },
      {
        id: 'p006',
        name: '杨枝甘露',
        image: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc',
        price: 24.00,
        description: '芒果西柚，清爽香甜',
        rating: 4.8,
        sales: 1654,
        stock: 70,
        isNew: true,
        category: 'c002'
      }
    ];
    
    // 根据关键词筛选（模拟）
    const keywordLower = keyword.toLowerCase();
    return allProducts.filter(product => 
      product.name.toLowerCase().includes(keywordLower) || 
      product.description.toLowerCase().includes(keywordLower)
    );
  },

  // 加载搜索建议
  loadSearchSuggest(keyword) {
    // 模拟搜索建议
    const suggestions = [
      `${keyword}奶茶`,
      `${keyword}拿铁`,
      `${keyword}冰淇淋`,
      `${keyword}甜点`
    ];
    
    this.setData({ searchSuggest: suggestions });
  },

  // 通过历史搜索
  searchByHistory(e) {
    const keyword = e.currentTarget.dataset.keyword;
    this.setData({
      searchKeyword: keyword,
      showSuggest: false
    });
    this.search();
  },

  // 通过热门搜索
  searchByHot(e) {
    const keyword = e.currentTarget.dataset.keyword;
    this.setData({
      searchKeyword: keyword,
      showSuggest: false
    });
    this.search();
  },

  // 通过建议搜索
  searchBySuggest(e) {
    const keyword = e.currentTarget.dataset.keyword;
    this.setData({
      searchKeyword: keyword,
      showSuggest: false
    });
    this.search();
  },

  // 返回
  goBack() {
    wx.navigateBack();
  },

  // 清除历史记录
  clearHistory() {
    wx.showModal({
      title: '确认清除',
      content: '确定要清除所有搜索历史吗？',
      success: (res) => {
        if (res.confirm) {
          storage.clearSearchHistory();
          this.setData({ searchHistory: [] });
          
          wx.showToast({
            title: '已清除',
            icon: 'success'
          });
        }
      }
    });
  },

  // 商品点击
  onProductTap(e) {
    const productId = e.detail.productId;
    wx.navigateTo({
      url: `/pages/product/product?id=${productId}`
    });
  },

  // 收藏状态变化
  onFavoriteChange(e) {
    console.log('收藏状态变化:', e.detail);
  },

  // 添加到购物车
  onAddToCart(e) {
    console.log('添加到购物车:', e.detail);
  },

  // 改变排序方式
  changeSort(e) {
    const sortBy = e.currentTarget.dataset.sort;
    this.setData({ sortBy }, () => {
      this.filterAndSortResults();
    });
  },

  // 分类筛选
  filterByCategory(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({ activeCategory: category }, () => {
      this.filterAndSortResults();
    });
  },

  // 筛选和排序结果
  filterAndSortResults() {
    let results = [...this.data.searchResults];
    const { activeCategory, sortBy } = this.data;
    
    // 分类筛选
    if (activeCategory) {
      results = results.filter(item => item.category === activeCategory);
    }
    
    // 排序
    switch (sortBy) {
      case 'sales':
        results.sort((a, b) => b.sales - a.sales);
        break;
      case 'price_asc':
        results.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        results.sort((a, b) => b.price - a.price);
        break;
      case 'default':
      default:
        // 默认排序（相关性）
        results.sort((a, b) => b.rating * 1000 + b.sales - (a.rating * 1000 + a.sales));
        break;
    }
    
    this.setData({ filteredResults: results });
  },

  // 重置搜索
  resetSearch() {
    this.setData({
      searchKeyword: '',
      showResults: false,
      showSuggest: false,
      searchResults: [],
      filteredResults: []
    });
  },

  // 设置加载状态
  setLoading(loading) {
    this.setData({ loading });
    
    if (loading) {
      wx.showLoading({
        title: '搜索中...',
        mask: true
      });
    } else {
      wx.hideLoading();
    }
  }
});