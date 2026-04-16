/**
 * Mock 数据模块
 *
 * 本项目为纯前端演示项目，不依赖后端 API。
 * 此文件提供各业务模块的初始数据，作为 localStorage 缓存的 fallback。
 * 当 localStorage 中无对应缓存时，各管理页面会从此处加载初始数据。
 *
 * 数据结构与字段说明见各 export 上方的注释。
 */

// 用户管理 Mock 数据（password 字段用于密码重置功能）
export const mockUsers = [
  { id: 1, username: 'admin', password: 'admin123', name: '系统管理员', phone: '13800001001', email: 'admin@example.com', role: '超级管理员', status: '启用', createTime: '2024-01-10' },
  { id: 2, username: 'test', password: 'test123', name: '测试用户', phone: '13900002002', email: 'test@example.com', role: '店铺管理员', status: '启用', createTime: '2024-02-15' }
]

// 角色管理 Mock 数据（permissions 字段存储权限 ID 数组）
export const mockRoles = [
  { id: 1, name: '超级管理员', code: 'SUPER_ADMIN', description: '拥有系统所有权限', permissions: [11, 12, 21, 31, 41], userCount: 1, status: '启用', createTime: '2024-01-01' },
  { id: 2, name: '店铺管理员', code: 'SHOP_ADMIN', description: '管理店铺和商品信息', permissions: [21, 31, 41], userCount: 5, status: '启用', createTime: '2024-02-01' }
]

// 店铺管理 Mock 数据
export const mock_shops = [
  { id: 1, name: '品牌旗舰店A', code: 'SHOP001', sap_code: 'SAP-A001', brand_fee_rate: '5%', brand: '耐克', channel: '天猫', company: '某某科技有限公司', short_name: '旗舰A', settlement_method: '月结', settlement_note: '每月15日结算', status: '营业中' },
  { id: 2, name: '品牌专卖店B', code: 'SHOP002', sap_code: 'SAP-B002', brand_fee_rate: '3%', brand: '阿迪达斯', channel: '京东', company: '某某贸易有限公司', short_name: '专卖B', settlement_method: '季结', settlement_note: '每季度末结算', status: '营业中' },
  { id: 3, name: '折扣店C', code: 'SHOP003', sap_code: 'SAP-C003', brand_fee_rate: '8%', brand: '李宁', channel: '唯品会', company: '某某商贸有限公司', short_name: '折扣C', settlement_method: '月结', settlement_note: '每月20日结算', status: '暂停营业' },
  { id: 4, name: '旗舰店D', code: 'SHOP004', sap_code: 'SAP-D004', brand_fee_rate: '4%', brand: '安踏', channel: '拼多多', company: '某某实业有限公司', short_name: '旗舰D', settlement_method: '半月结', settlement_note: '每月1日和15日结算', status: '营业中' },
  { id: 5, name: '奥莱店E', code: 'SHOP005', sap_code: 'SAP-E005', brand_fee_rate: '6%', brand: '特步', channel: '抖音', company: '某某电商有限公司', short_name: '奥莱E', settlement_method: '月结', settlement_note: '每月25日结算', status: '营业中' }
]

// 商品管理 Mock 数据
export const mockGoods = [
  { id: 1, brandName: '耐克', barcode: '6901234567890', factoryName: '东莞制造工厂', warehouseName: '华南仓' },
  { id: 2, brandName: '阿迪达斯', barcode: '6901234567891', factoryName: '苏州制造工厂', warehouseName: '华东仓' },
  { id: 3, brandName: '李宁', barcode: '6901234567892', factoryName: '北京制造工厂', warehouseName: '华北仓' },
  { id: 4, brandName: '安踏', barcode: '6901234567893', factoryName: '厦门制造工厂', warehouseName: '华南仓' },
  { id: 5, brandName: '特步', barcode: '6901234567894', factoryName: '泉州制造工厂', warehouseName: '华东仓' },
  { id: 6, brandName: '耐克', barcode: '6901234567895', factoryName: '广州制造工厂', warehouseName: '华南仓' },
  { id: 7, brandName: '阿迪达斯', barcode: '6901234567896', factoryName: '上海制造工厂', warehouseName: '华东仓' },
  { id: 8, brandName: '李宁', barcode: '6901234567897', factoryName: '天津制造工厂', warehouseName: '华北仓' }
]

// 唯品分销档案 Mock 数据
export const mockDistributions = [
  { id: 1, brandName: '耐克', warehouse: '华南仓', partnerName: '联营商A', shareRatio: '30%', distributionRatio: '70%', settlementMethod: '月结' },
  { id: 2, brandName: '阿迪达斯', warehouse: '华东仓', partnerName: '联营商B', shareRatio: '25%', distributionRatio: '75%', settlementMethod: '季结' },
  { id: 3, brandName: '李宁', warehouse: '华北仓', partnerName: '联营商C', shareRatio: '35%', distributionRatio: '65%', settlementMethod: '月结' },
  { id: 4, brandName: '安踏', warehouse: '华南仓', partnerName: '联营商D', shareRatio: '20%', distributionRatio: '80%', settlementMethod: '半月结' },
  { id: 5, brandName: '特步', warehouse: '华东仓', partnerName: '联营商E', shareRatio: '28%', distributionRatio: '72%', settlementMethod: '月结' },
  { id: 6, brandName: '耐克', warehouse: '华北仓', partnerName: '联营商F', shareRatio: '32%', distributionRatio: '68%', settlementMethod: '季结' }
]
