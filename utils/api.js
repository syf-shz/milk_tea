// utils/api.js
const { get, post, put, delete: del, uploadFile } = require('./request.js');

// 用户认证相关
const authApi = {
  // 微信登录
  wechatLogin: (code, userInfo) => post('/auth/wechat-login', { code, userInfo }),
  
  // 账号密码登录
  login: (username, password) => post('/auth/login', { username, password }),
  
  // 登出
  logout: () => post('/auth/logout'),
  
  // 获取用户信息
  getUserProfile: () => get('/user/profile'),
  
  // 更新用户信息
  updateUserProfile: (data) => put('/user/profile', data),
  
  // 更新手机号
  updatePhone: (phone, captcha) => put('/user/phone', { phone, captcha })
};

// 商品相关
const productApi = {
  // 获取首页数据
  getHomeData: (params) => get('/home/index', params),
  
  // 获取商品详情
  getProductDetail: (id) => get(`/products/${id}`),
  
  // 获取分类商品
  getCategoryProducts: (categoryId, params) => get(`/categories/${categoryId}/products`, params),
  
  // 商品搜索
  searchProducts: (keyword, params) => get('/search/products', { keyword, ...params }),
  
  // 获取搜索热词
  getHotKeywords: () => get('/search/hot'),
  
  // 获取搜索建议
  getSearchSuggest: (keyword) => get('/search/suggest', { keyword }),
  
  // 收藏商品
  favoriteProduct: (id) => post(`/products/${id}/favorite`),
  
  // 取消收藏
  unfavoriteProduct: (id) => del(`/products/${id}/favorite`),
  
  // 获取收藏状态
  getFavoriteStatus: (id) => get(`/products/${id}/favorite/status`),
  
  // 保存搜索历史
  saveSearchHistory: (keyword, type = 'product') => post('/search/history', { keyword, type }),
  
  // 清空搜索历史
  clearSearchHistory: () => del('/search/history')
};

// 购物车相关
const cartApi = {
  // 获取购物车
  getCart: () => get('/cart'),
  
  // 添加商品到购物车
  addToCart: (data) => post('/cart/items', data),
  
  // 更新购物车项
  updateCartItem: (id, data) => put(`/cart/items/${id}`, data),
  
  // 删除购物车项
  deleteCartItem: (id) => del(`/cart/items/${id}`),
  
  // 批量操作
  batchCart: (action, itemIds) => post('/cart/batch', { action, itemIds }),
  
  // 清空购物车
  clearCart: () => del('/cart'),
  
  // 获取结算信息
  getCheckoutInfo: (data) => post('/cart/checkout', data),
  
  // 验证订单
  validateOrder: (data) => post('/cart/validate', data)
};

// 订单相关
const orderApi = {
  // 创建订单
  createOrder: (data) => post('/orders', data),
  
  // 立即购买
  buyNow: (data) => post('/orders/buy-now', data),
  
  // 获取订单列表
  getOrderList: (params) => get('/orders', params),
  
  // 获取订单详情
  getOrderDetail: (id) => get(`/orders/${id}`),
  
  // 取消订单
  cancelOrder: (id, reason) => post(`/orders/${id}/cancel`, { reason }),
  
  // 确认收货
  confirmOrder: (id) => post(`/orders/${id}/confirm`),
  
  // 催单
  remindOrder: (id) => post(`/orders/${id}/remind`),
  
  // 申请退款
  applyRefund: (id, data) => post(`/orders/${id}/refund/apply`, data),
  
  // 评价订单
  rateOrder: (id, data) => post(`/orders/${id}/rate`, data),
  
  // 获取支付参数
  getPayParams: (id, data) => post(`/orders/${id}/pay`, data),
  
  // 查询支付状态
  getPayStatus: (id) => get(`/orders/${id}/pay/status`)
};

// 地址相关
const addressApi = {
  // 获取地址列表
  getAddressList: (params) => get('/user/addresses', params),
  
  // 添加地址
  addAddress: (data) => post('/user/addresses', data),
  
  // 更新地址
  updateAddress: (id, data) => put(`/user/addresses/${id}`, data),
  
  // 删除地址
  deleteAddress: (id) => del(`/user/addresses/${id}`),
  
  // 设置默认地址
  setDefaultAddress: (id) => put(`/user/addresses/${id}/default`),
  
  // 根据定位获取地址
  getAddressByLocation: (longitude, latitude) => get('/user/addresses/location', { longitude, latitude })
};

// 优惠券相关
const couponApi = {
  // 获取优惠券列表
  getCouponList: (params) => get('/coupons', params),
  
  // 领取优惠券
  receiveCoupon: (id) => post(`/coupons/${id}/receive`),
  
  // 批量领取（修复：去掉连字符）
  batchReceiveCoupon: (couponIds) => post('/coupons/batchreceive', { couponIds })
};

// 积分相关
const pointsApi = {
  // 获取积分明细
  getPointsTransactions: (params) => get('/points/transactions', params),
  
  // 积分兑换
  exchangePoints: (data) => post('/points/exchange', data)
};

// 门店相关
const storeApi = {
  // 获取附近门店
  getNearbyStores: (params) => get('/stores/nearby', params),
  
  // 获取门店详情
  getStoreDetail: (id) => get(`/stores/${id}`),
  
  // 收藏门店
  favoriteStore: (id) => post(`/stores/${id}/favorite`),
  
  // 取消收藏门店
  unfavoriteStore: (id) => del(`/stores/${id}/favorite`)
};

// 系统相关
const systemApi = {
  // 获取系统配置
  getSystemConfig: () => get('/system/config'),
  
  // 获取页面配置（修复：去掉连字符）
  getPageConfig: (page) => get(`/system/pageconfig/${page}`),
  
  // 获取消息列表
  getNotifications: (params) => get('/notifications', params),
  
  // 标记消息已读
  markNotificationRead: (id) => put(`/notifications/${id}/read`),
  
  // 批量标记已读（修复：去掉连字符）
  batchMarkNotificationRead: (ids) => post('/notifications/batchread', { ids }),
  
  // 上传文件
  uploadFile: (filePath, data) => uploadFile('/upload', filePath, data)
};

// 会员相关（新增模块）
const memberApi = {
  // 获取会员信息
  getMemberInfo: () => get('/member/info'),
  
  // 领取生日特权
  receiveBirthdayGift: () => post('/member/birthday-gift/receive')
};

// 社交功能（新增模块）
const socialApi = {
  // 获取分享信息
  getShareInfo: () => get('/user/share/info'),
  
  // 生成邀请海报
  generatePoster: (data) => post('/user/share/poster', data),
  
  // 记录分享行为
  recordShare: (data) => post('/user/share/record', data)
};

module.exports = {
  authApi,
  productApi,
  cartApi,
  orderApi,
  addressApi,
  couponApi,
  pointsApi,
  storeApi,
  systemApi,
  memberApi,
  socialApi
};