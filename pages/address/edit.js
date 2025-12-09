// pages/address/edit.js
const storage = require('../../utils/storage.js');
const util = require('../../utils/util.js');

Page({
  data: {
    // 地址ID（编辑模式下）
    addressId: '',
    
    // 表单数据
    formData: {
      name: '',
      phone: '',
      province: '',
      city: '',
      district: '',
      detail: '',
      isDefault: false,
      label: ''
    },
    
    // 标签选项
    labelOptions: ['家', '公司', '学校'],
    
    // 是否为编辑模式
    isEditMode: false,
    
    // 提交状态
    submitting: false
  },

  onLoad(options) {
    const addressId = options.id;
    
    if (addressId) {
      // 编辑模式
      this.setData({ 
        addressId,
        isEditMode: true
      });
      wx.setNavigationBarTitle({ title: '编辑地址' });
      this.loadAddressDetail(addressId);
    } else {
      // 新增模式
      wx.setNavigationBarTitle({ title: '添加地址' });
    }
  },

  // 加载地址详情
  loadAddressDetail(addressId) {
    const addresses = storage.getAddresses();
    const address = addresses.find(addr => addr.id === addressId);
    
    if (address) {
      this.setData({
        formData: {
          name: address.name || '',
          phone: address.phone || '',
          province: address.province || '',
          city: address.city || '',
          district: address.district || '',
          detail: address.detail || '',
          isDefault: address.isDefault || false,
          label: address.label || address.type || ''
        }
      });
    } else {
      wx.showToast({
        title: '地址不存在',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }
  },

  // 输入姓名
  onNameInput(e) {
    this.setData({
      'formData.name': e.detail.value
    });
  },

  // 输入电话
  onPhoneInput(e) {
    this.setData({
      'formData.phone': e.detail.value
    });
  },

  // 选择地区
  chooseRegion() {
    const { province, city, district } = this.data.formData;
    const region = [province, city, district].filter(Boolean);
    
    wx.showModal({
      title: '地区选择',
      content: '暂时使用模拟数据，实际应调用地区选择组件',
      showCancel: false,
      success: () => {
        // 模拟选择地区
        this.setData({
          'formData.province': '广东省',
          'formData.city': '深圳市',
          'formData.district': '南山区'
        });
      }
    });
  },

  // 输入详细地址
  onDetailInput(e) {
    this.setData({
      'formData.detail': e.detail.value
    });
  },

  // 选择标签
  selectLabel(e) {
    const label = e.currentTarget.dataset.label;
    this.setData({
      'formData.label': label
    });
  },

  // 切换默认地址
  toggleDefault(e) {
    this.setData({
      'formData.isDefault': e.detail.value
    });
  },

  // 验证表单
  validateForm() {
    const { name, phone, province, city, district, detail } = this.data.formData;
    
    if (!name || !name.trim()) {
      wx.showToast({
        title: '请输入收货人姓名',
        icon: 'none'
      });
      return false;
    }
    
    if (!phone || !util.validatePhone(phone)) {
      wx.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      });
      return false;
    }
    
    if (!province || !city || !district) {
      wx.showToast({
        title: '请选择所在地区',
        icon: 'none'
      });
      return false;
    }
    
    if (!detail || !detail.trim()) {
      wx.showToast({
        title: '请输入详细地址',
        icon: 'none'
      });
      return false;
    }
    
    return true;
  },

  // 保存地址
  async saveAddress() {
    if (this.data.submitting) return;
    
    // 验证表单
    if (!this.validateForm()) {
      return;
    }
    
    this.setData({ submitting: true });
    
    try {
      let addresses = storage.getAddresses();
      const { formData, addressId, isEditMode } = this.data;
      
      if (isEditMode) {
        // 编辑模式：更新现有地址
        const index = addresses.findIndex(addr => addr.id === addressId);
        if (index >= 0) {
          addresses[index] = {
            ...addresses[index],
            ...formData,
            fullAddress: `${formData.province}${formData.city}${formData.district}${formData.detail}`
          };
          
          // 如果设置为默认，取消其他默认地址
          if (formData.isDefault) {
            addresses = addresses.map((addr, i) => ({
              ...addr,
              isDefault: i === index
            }));
          }
        }
      } else {
        // 新增模式：添加新地址
        const newAddress = {
          id: 'addr_' + Date.now(),
          ...formData,
          fullAddress: `${formData.province}${formData.city}${formData.district}${formData.detail}`,
          type: formData.label
        };
        
        // 如果是第一个地址或设置为默认
        if (addresses.length === 0 || formData.isDefault) {
          // 取消其他默认地址
          addresses = addresses.map(addr => ({
            ...addr,
            isDefault: false
          }));
          newAddress.isDefault = true;
        }
        
        addresses.push(newAddress);
      }
      
      // 保存到本地存储
      storage.saveAddresses(addresses);
      
      // 模拟保存延迟
      await new Promise(resolve => setTimeout(resolve, 500));
      
      wx.showToast({
        title: '保存成功',
        icon: 'success',
        duration: 1500
      });
      
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
      
    } catch (error) {
      console.error('保存地址失败:', error);
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      });
    } finally {
      this.setData({ submitting: false });
    }
  },

  // 删除地址
  deleteAddress() {
    wx.showModal({
      title: '删除地址',
      content: '确定要删除该地址吗？',
      confirmColor: '#FF6B6B',
      success: (res) => {
        if (res.confirm) {
          this.confirmDelete();
        }
      }
    });
  },

  // 确认删除
  async confirmDelete() {
    try {
      let addresses = storage.getAddresses();
      const { addressId } = this.data;
      
      // 检查是否为默认地址
      const address = addresses.find(addr => addr.id === addressId);
      const isDefault = address && address.isDefault;
      
      // 删除地址
      addresses = addresses.filter(addr => addr.id !== addressId);
      
      // 如果删除的是默认地址，设置第一个为默认
      if (isDefault && addresses.length > 0) {
        addresses[0].isDefault = true;
      }
      
      // 保存到本地存储
      storage.saveAddresses(addresses);
      
      wx.showToast({
        title: '删除成功',
        icon: 'success',
        duration: 1500
      });
      
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
      
    } catch (error) {
      console.error('删除地址失败:', error);
      wx.showToast({
        title: '删除失败',
        icon: 'none'
      });
    }
  }
});
