import http from '../http';
import { apiConfig } from '../config';
import * as mockAuth from '../mock/auth';

const useMock = apiConfig.useMock;
const unwrap = (response) => {
  const code = response?.code ?? response?.status;
  if (code && code !== 200) {
    const message = response?.message || response?.msg || '请求失败';
    return Promise.reject(new Error(message));
  }
  return response?.data ?? response;
};

export const login = async (payload) => {
  const body = payload?.username ? { username: payload.username, password: payload.password } : payload;
  if (!body?.username || !body?.password) {
    return Promise.reject(new Error('用户名和密码不能为空'));
  }
  let data;
  if (useMock) {
    data = await mockAuth.login(body);
  } else {
    const form = new URLSearchParams();
    form.append('username', body.username);
    form.append('password', body.password);
    data = await http.post('/api/user/login', form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
  }
  const unwrapped = unwrap(data);
  // Backend now returns token string in data; normalize for store consumption
  if (typeof unwrapped === 'string') {
    return { token: unwrapped };
  }
  return unwrapped;
};

export const register = async (payload) => {
  const data = useMock
    ? await mockAuth.register(payload)
    : await http.post('/api/user/register', payload);
  return unwrap(data) || {};
};

export const selectIdentity = async (payload) => {
  const data = useMock
    ? await mockAuth.selectIdentity(payload)
    : await http.post('/api/user/identity', null, { params: payload });
  return unwrap(data);
};

export const resetPassword = async (payload) => {
  const data = useMock
    ? await mockAuth.resetPassword(payload)
    : await http.post('/api/user/forgotpassword', payload);
  return unwrap(data);
};

export const changePassword = async (payload) => {
  const data = useMock
    ? await mockAuth.resetPassword(payload)
    : await http.put('/api/user/password', payload);
  return unwrap(data);
};
