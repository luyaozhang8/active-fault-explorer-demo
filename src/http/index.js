// 导入axios
import axios from 'axios'


//1. 创建新的axios实例，
const service = axios.create({
    // 演示版无后端；如需接入，在 .env 中设置 VUE_APP_BASE_URL
    baseURL: process.env.VUE_APP_BASE_URL || '',
    timeout: 1000 * 1000
})
export default service