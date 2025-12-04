// pages/cart/cart.js - 修复版
const app = getApp();
const storage = require('../../utils/storage.js');

Page({
  data: {
    // 购物车商品
    cartItems: [],
    
    // 是否编辑模式
    isEditing: false,
    
    // 全选状态
    isAllSelected: false,
    
    // 选中商品数量
    selectedCount: 0,
    
    // 选中商品总价
    selectedAmount: 0,
    
    // 总金额
    totalAmount: 0,
    
    // 总优惠金额
    totalDiscount: 0,
    
    // 优惠券
    availableCoupons: [],
    selectedCoupon: null,
    
    // 积分
    availablePoints: 1000,
    usePoints: false,
    pointsToUse: 0,
    pointsDiscount: 0,
    maxPoints: 0,
    
    // 备注
    remark: '',
    
    // 甜度标签映射
    sweetnessLabels: {
      'no_sugar': '无糖',
      'low_sugar': '三分糖',
      'half_sugar': '五分糖',
      'less_sugar': '七分糖',
      'normal': '正常糖'
    },
    
    // 温度标签映射
    temperatureLabels: {
      'hot': '热',
      'warm': '温',
      'no_ice': '去冰',
      'less_ice': '少冰',
      'normal': '正常冰'
    }
  },

  onLoad() {
    console.log('cart.js onLoad');
    this.loadCartData();
    this.loadCoupons();
  },

  onShow() {
    console.log('cart.js onShow');
    this.loadCartData();
    this.updateCartCount();
  },

  onPullDownRefresh() {
    console.log('cart.js onPullDownRefresh');
    this.loadCartData();
    wx.stopPullDownRefresh();
  },

  // 加载购物车数据
  loadCartData() {
    console.log('加载购物车数据');
    
    try {
      const cart = storage.getCart();
      console.log('获取到的购物车数据:', cart);
      
      // 为每个商品添加选中状态
      const cartItems = cart.map(item => ({
        ...item,
        selected: false,
        stock: item.stock || 99,  // 默认库存
        // 确保所有必要字段都有值
        customizations: item.customizations || {
          sweetness: 'normal',
          temperature: 'normal',
          toppings: []
        },
        toppingsCost: item.toppingsCost || 0,
        subtotal: item.subtotal || (item.price * item.quantity) + (item.toppingsCost || 0)
      }));
      
      console.log('处理后的购物车数据:', cartItems);
      
      this.setData({ cartItems }, () => {
        this.calculateSummary();
      });
    } catch (error) {
      console.error('加载购物车数据失败:', error);
      wx.showToast({
        title: '加载购物车失败',
        icon: 'none'
      });
    }
  },

  // 加载优惠券
  loadCoupons() {
    console.log('加载优惠券数据');
    
    // 模拟优惠券数据
    const availableCoupons = [
      {
        id: 'coupon_001',
        name: '满30减5',
        value: 5,
        minAmount: 30,
        description: '全场通用'
      },
      {
        id: 'coupon_002',
        name: '满50减10',
        value: 10,
        minAmount: 50,
        description: '仅限茶饮类'
      },
      {
        id: 'coupon_003',
        name: '饮品8折券',
        value: 0.2,  // 折扣率
        minAmount: 0,
        maxDiscount: 15,
        description: '最高优惠15元'
      }
    ];
    
    this.setData({ availableCoupons });
  },

  // 更新购物车数量
  updateCartCount() {
    const count = app.updateCartCount();
    console.log('更新购物车数量:', count);
    return count;
  },

  // 计算汇总信息
  calculateSummary() {
    console.log('计算汇总信息');
    
    const { cartItems } = this.data;
    
    // 计算选中商品数量和总价
    let selectedCount = 0;
    let selectedAmount = 0;
    let selectedItemCount = 0;
    
    cartItems.forEach(item => {
      if (item.selected) {
        selectedItemCount++;
        selectedCount += (item.quantity || 1);
        selectedAmount += (item.subtotal || 0);
      }
    });
    
    console.log('选中信息:', { selectedItemCount, selectedCount, selectedAmount });
    
    // 计算优惠
    const discount = this.calculateDiscount(selectedAmount);
    
    // 计算积分抵扣
    const pointsDiscount = this.calculatePointsDiscount();
    
    // 计算最终金额
    const totalAmount = Math.max(0, selectedAmount - discount - pointsDiscount);
    
    // 更新全选状态
    const isAllSelected = cartItems.length > 0 && cartItems.every(item => item.selected);
    
    this.setData({
      selectedCount,
      selectedAmount,
      totalDiscount: discount + pointsDiscount,
      totalAmount: totalAmount.toFixed(2),
      isAllSelected
    });
    
    console.log('汇总计算结果:', {
      selectedCount,
      selectedAmount,
      totalDiscount: discount + pointsDiscount,
      totalAmount: totalAmount.toFixed(2),
      isAllSelected
    });
  },

  // 计算优惠金额
  calculateDiscount(amount) {
    const { selectedCoupon } = this.data;
    
    if (!selectedCoupon) return 0;
    
    if (amount < selectedCoupon.minAmount) {
      return 0;
    }
    
    if (selectedCoupon.value < 1) {
      // 折扣券
      const discount = amount * selectedCoupon.value;
      const maxDiscount = selectedCoupon.maxDiscount || 999;
      return Math.min(discount, maxDiscount);
    } else {
      // 满减券
      return Math.min(selectedCoupon.value, amount);
    }
  },

  // 计算积分抵扣
  calculatePointsDiscount() {
    const { usePoints, pointsToUse } = this.data;
    
    if (!usePoints || pointsToUse <= 0) return 0;
    
    // 100积分 = 1元
    return pointsToUse / 100;
  },

  // 获取甜度标签
  getSweetnessLabel(value) {
    return this.data.sweetnessLabels[value] || value || '正常糖';
  },

  // 获取温度标签
  getTemperatureLabel(value) {
    return this.data.temperatureLabels[value] || value || '正常冰';
  },

  // 获取加料文本
  getToppingsText(toppings) {
    if (!toppings || toppings.length === 0) return '';
    
    if (Array.isArray(toppings)) {
      if (toppings.length > 0 && typeof toppings[0] === 'object') {
        // toppings是对象数组
        return toppings.map(t => t.name).join('、');
      } else {
        // toppings是ID数组
        return toppings.join('、');
      }
    }
    
    return '';
  },

  // 切换编辑模式
  toggleEditMode() {
    console.log('切换编辑模式');
    
    const newMode = !this.data.isEditing;
    
    if (newMode) {
      // 进入编辑模式时，取消所有选中
      const cartItems = this.data.cartItems.map(item => ({
        ...item,
        selected: false
      }));
      
      this.setData({
        isEditing: newMode,
        cartItems,
        isAllSelected: false,
        selectedCount: 0,
        selectedAmount: 0,
        totalAmount: 0
      });
    } else {
      // 退出编辑模式
      this.setData({ isEditing: newMode });
    }
  },

  // 显示清空确认
  showClearConfirm() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空购物车吗？',
      confirmColor: '#FF6B6B',
      success: (res) => {
        if (res.confirm) {
          this.clearCart();
        }
      }
    });
  },

  // 清空购物车
  clearCart() {
    console.log('清空购物车');
    
    storage.saveCart([]);
    this.loadCartData();
    this.updateCartCount();
    
    wx.showToast({
      title: '购物车已清空',
      icon: 'success'
    });
  },

  // 跳转到首页
  goToIndex() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 切换全选
  toggleSelectAll() {
    console.log('切换全选');
    
    const { cartItems, isAllSelected } = this.data;
    
    const newSelectedState = !isAllSelected;
    const newCartItems = cartItems.map(item => ({
      ...item,
      selected: newSelectedState
    }));
    
    this.setData({
      cartItems: newCartItems,
      isAllSelected: newSelectedState
    }, () => {
      this.calculateSummary();
    });
  },

  // 切换单个商品选中状态
  toggleSelectItem(e) {
    const index = e.currentTarget.dataset.index;
    console.log('切换商品选中状态，索引:', index);
    
    if (index === undefined || index === null) {
      console.error('索引无效:', index);
      return;
    }
    
    const cartItems = [...this.data.cartItems];
    
    // 确保索引有效
    if (index >= 0 && index < cartItems.length) {
      cartItems[index].selected = !cartItems[index].selected;
      
      this.setData({ cartItems }, () => {
        this.calculateSummary();
      });
    } else {
      console.error('索引超出范围:', index, 'cartItems长度:', cartItems.length);
    }
  },

  // 跳转到商品详情
  goToProduct(e) {
    const productId = e.currentTarget.dataset.id;
    console.log('跳转到商品详情:', productId);
    
    if (productId) {
      wx.navigateTo({
        url: `/pages/product/product?id=${productId}`
      });
    }
  },

  // 删除商品
  deleteItem(e) {
    const index = e.currentTarget.dataset.index;
    console.log('删除商品，索引:', index);
    
    if (index === undefined || index === null) {
      console.error('索引无效:', index);
      return;
    }
    
    const cartItems = [...this.data.cartItems];
    
    // 确保索引有效
    if (index >= 0 && index < cartItems.length) {
      cartItems.splice(index, 1);
      
      // 保存到本地存储
      const cart = cartItems.map(item => {
        const { selected, stock, ...rest } = item;
        return rest;
      });
      
      storage.saveCart(cart);
      
      this.setData({ cartItems }, () => {
        this.calculateSummary();
        this.updateCartCount();
      });
      
      wx.showToast({
        title: '删除成功',
        icon: 'success'
      });
    } else {
      console.error('索引超出范围:', index, 'cartItems长度:', cartItems.length);
    }
  },

  // 删除选中商品
  deleteSelectedItems() {
    console.log('删除选中商品');
    
    const { cartItems } = this.data;
    const newCartItems = cartItems.filter(item => !item.selected);
    
    // 保存到本地存储
    const cart = newCartItems.map(item => {
      const { selected, stock, ...rest } = item;
      return rest;
    });
    
    storage.saveCart(cart);
    
    this.setData({ cartItems: newCartItems }, () => {
      this.calculateSummary();
      this.updateCartCount();
    });
    
    wx.showToast({
      title: '删除成功',
      icon: 'success'
    });
  },

  // 数量变化
  onQuantityChange(e) {
    const index = e.currentTarget.dataset.index;
    const quantity = e.detail.value;
    
    console.log('数量变化，索引:', index, '数量:', quantity);
    
    if (index === undefined || index === null) {
      console.error('索引无效:', index);
      return;
    }
    
    const cartItems = [...this.data.cartItems];
    
    // 确保索引有效
    if (index >= 0 && index < cartItems.length) {
      cartItems[index].quantity = parseInt(quantity) || 1;
      cartItems[index].subtotal = (cartItems[index].price + (cartItems[index].toppingsCost || 0)) * cartItems[index].quantity;
      
      // 保存到本地存储
      const cart = cartItems.map(item => {
        const { selected, stock, ...rest } = item;
        return rest;
      });
      
      storage.saveCart(cart);
      
      this.setData({ cartItems }, () => {
        this.calculateSummary();
        this.updateCartCount();
      });
    } else {
      console.error('索引超出范围:', index, 'cartItems长度:', cartItems.length);
    }
  },

  // 跳转到优惠券页
  goToCoupons() {
    wx.navigateTo({
      url: '/pages/coupon/coupon'
    });
  },

  // 切换使用积分
  toggleUsePoints(e) {
    const usePoints = e.detail.value;
    console.log('切换使用积分:', usePoints);
    
    if (usePoints) {
      // 计算最大可用积分
      const maxPoints = Math.min(this.data.availablePoints, this.data.selectedAmount * 100);
      const pointsToUse = Math.min(this.data.pointsToUse, maxPoints);
      
      this.setData({
        usePoints,
        maxPoints,
        pointsToUse
      }, () => {
        this.calculateSummary();
      });
    } else {
      this.setData({ usePoints }, () => {
        this.calculateSummary();
      });
    }
  },

  // 积分输入
  onPointsInput(e) {
    let pointsToUse = parseInt(e.detail.value) || 0;
    const { maxPoints } = this.data;
    
    console.log('积分输入:', pointsToUse, '最大积分:', maxPoints);
    
    // 限制在最大范围内
    if (pointsToUse > maxPoints) {
      pointsToUse = maxPoints;
      wx.showToast({
        title: `最多可使用${maxPoints}积分`,
        icon: 'none'
      });
    }
    
    if (pointsToUse < 0) {
      pointsToUse = 0;
    }
    
    // 必须是100的倍数
    pointsToUse = Math.floor(pointsToUse / 100) * 100;
    
    const pointsDiscount = pointsToUse / 100;
    
    this.setData({
      pointsToUse,
      pointsDiscount
    }, () => {
      this.calculateSummary();
    });
  },

  // 备注输入
  onRemarkInput(e) {
    this.setData({
      remark: e.detail.value
    });
  },

  // 跳转到结算页
  goToCheckout() {
    const { cartItems, selectedCoupon, usePoints, pointsToUse, remark } = this.data;
    
    console.log('跳转到结算页，数据:', { cartItems, selectedCoupon, usePoints, pointsToUse, remark });
    
    // 获取选中的商品
    const selectedItems = cartItems.filter(item => item.selected);
    
    if (selectedItems.length === 0) {
      wx.showToast({
        title: '请选择要结算的商品',
        icon: 'none'
      });
      return;
    }
    
    // 准备结算数据
    const checkoutData = {
      items: selectedItems.map(item => {
        const { selected, stock, ...rest } = item;
        return rest;
      }),
      coupon: selectedCoupon,
      usePoints,
      pointsToUse,
      remark
    };
    
    console.log('结算数据:', checkoutData);
    
    // 保存到本地存储
    wx.setStorageSync('checkoutData', checkoutData);
    
    // 跳转到结算页
    wx.navigateTo({
      url: '/pages/order/checkout'
    });
  }
});