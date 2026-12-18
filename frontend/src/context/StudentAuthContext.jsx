import { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const StudentAuthContext = createContext(null);

// Separate axios instance for the student portal so its token never
// collides with the admin token in localStorage.
const studentApi = axios.create({ baseURL: '/api' });

studentApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('sms_student_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

studentApi.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sms_student_token');
      localStorage.removeItem('sms_student');
      if (window.location.pathname.startsWith('/student') && window.location.pathname !== '/student/login') {
        window.location.href = '/student/login';
      }
    }
    return Promise.reject(err);
  }
);

export const useStudentApi = () => studentApi;

export const StudentAuthProvider = ({ children }) => {
  const [student, setStudent] = useState(() => {
    const stored = localStorage.getItem('sms_student');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('sms_student_token');
    if (token) {
      studentApi.get('/student-auth/profile')
        .then(res => {
          setStudent(res.data.student);
          localStorage.setItem('sms_student', JSON.stringify(res.data.student));
        })
        .catch(() => {
          localStorage.removeItem('sms_student_token');
          localStorage.removeItem('sms_student');
          setStudent(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (rollNumber, password) => {
    const { data } = await studentApi.post('/student-auth/login', { rollNumber, password });
    localStorage.setItem('sms_student_token', data.token);
    localStorage.setItem('sms_student', JSON.stringify(data.student));
    setStudent(data.student);
    return data;
  };

  const logout = async () => {
    try { await studentApi.post('/student-auth/logout'); } catch (_) {}
    localStorage.removeItem('sms_student_token');
    localStorage.removeItem('sms_student');
    setStudent(null);
  };

  return (
    <StudentAuthContext.Provider value={{ student, loading, login, logout }}>
      {children}
    </StudentAuthContext.Provider>
  );
};

export const useStudentAuth = () => useContext(StudentAuthContext);
