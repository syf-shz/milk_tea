// pages/address/address.js
const app = getApp();
const storage = require('../../utils/storage.js');

Page({
  data: {
    // 模式:list-列表模式, select-选择模式
    mode: 'list',
    
    // 地址列表
    addressList: [],
    
    // 当前选中的地址ID(选择模式下使用)
    selectedId: '',
    
    // 加载状态
    loading: false
  },

  onLoad(options) {
    const mode = options.mode || 'list';
    const selectedId = options.selectedId || '';
    
    this.setData({ mode, selectedId });
    
    // 设置导航栏标题
    wx.setNavigationBarTitle({
      title: mode === 'select' ? '选择地址' : '地址管理'
    });
    
    this.loadAddressList();
  },

  onShow() {
    this.loadAddressList();
  },

  onPullDownRefresh() {
    this.loadAddressList();
    wx.stopPullDownRefresh();
  },

  // 加载地址列表
  loadAddressList() {
    // 从本地存储获取地址
    let addressList = storage.getAddresses();
    
    // 如果本地没有地址，使用模拟数据
    if (!addressList || addressList.length === 0) {
      addressList = this.getMockAddresses();
      storage.saveAddresses(addressList);
    }
    
    this.setData({ addressList });
  },

  // 获取模拟地址数据
  getMockAddresses() {
    return [
      {
        id: 'addr_001',
        name: '张三',
        phone: '13800138001',
        province: '北京市',
        city: '北京市',
        district: '朝阳区',
        detail: '建国路88号SOHO现代城C座1801',
        isDefault: true,
        type: '公司',
        label: '公司',
        postalCode: '100022',
        longitude: 116.480878,
        latitude: 39.909187
      },
      {
        id: 'addr_002',
        name: '张三',
        phone: '13800138001',
        province: '北京市',
        city: '北京市',
        district: '海淀区',
        detail: '中关村大街1号海龙大厦15层',
        isDefault: false,
        type: '公司',
        label: '公司',
        postalCode: '100080',
        longitude: 116.316833,
        latitude: 39.983858
      },
      {
        id: 'addr_003',
        name: '张三',
        phone: '13800138001',
        province: '北京市',
        city: '北京市',
        district: '朝阳区',
        detail: '望京SOHO T3-B座2103',
        isDefault: false,
        type: '家',
        label: '家',
        postalCode: '100102',
        longitude: 116.480878,
        latitude: 39.909187
      }
    ];
  },

  // 添加地址
  addAddress() {
    wx.navigateTo({
      url: '/pages/address/edit'
    });
  },

  // 编辑地址
  editAddress(e) {
    e.stopPropagation();
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/address/edit?id=${id}`
    });
  },

  // 选择地址(选择模式)
  selectAddress(e) {
    const id = e.currentTarget.dataset.id;
    const address = this.data.addressList.find(addr => addr.id === id);
    
    if (this.data.mode === 'select' && address) {
      // 通过事件通道返回选中的地址
      const eventChannel = this.getOpenerEventChannel();
      if (eventChannel && eventChannel.emit) {
        eventChannel.emit('selectAddress', address);
      }
      
      wx.navigateBack();
    }
  },

  // 删除地址
  deleteAddress(e) {
    e.stopPropagation();
    const id = e.currentTarget.dataset.id;
    const addressList = this.data.addressList;
    const address = addressList.find(addr => addr.id === id);
    
    if (!address) return;
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除${address.name}的地址吗？`,
      confirmColor: '#FF6B6B',
      success: (res) => {
        if (res.confirm) {
          this.handleDeleteAddress(id);
        }
      }
    });
  },

  // 处理删除地址
  handleDeleteAddress(id) {
    let addressList = this.data.addressList;
    
    // 检查是否为默认地址
    const address = addressList.find(addr => addr.id === id);
    const isDefault = address && address.isDefault;
    
    // 删除地址
    addressList = addressList.filter(addr => addr.id !== id);
    
    // 如果删除的是默认地址，设置第一个地址为默认
    if (isDefault && addressList.length > 0) {
      addressList[0].isDefault = true;
    }
    
    // 保存到本地存储
    storage.saveAddresses(addressList);
    
    // 更新数据
    this.setData({ addressList });
    
    wx.showToast({
      title: '删除成功',
      icon: 'success'
    });
  },

  // 切换默认地址
  toggleDefault(e) {
    e.stopPropagation();
    const id = e.currentTarget.dataset.id;
    let addressList = this.data.addressList;
    
    // 更新所有地址的默认状态
    addressList = addressList.map(addr => ({
      ...addr,
      isDefault: addr.id === id
    }));
    
    // 保存到本地存储
    storage.saveAddresses(addressList);
    
    // 更新数据
    this.setData({ addressList });
    
    wx.showToast({
      title: '已设为默认地址',
      icon: 'success'
    });
  }
});