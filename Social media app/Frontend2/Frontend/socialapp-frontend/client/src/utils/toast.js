import { toast } from 'react-toastify';

export const notify = {
  success: (msg) => toast.success(msg),
  error: (msg) => toast.error(msg),
  info: (msg) => toast.info(msg),
  warn: (msg) => toast.warn(msg),
  promise: (promise, { pending, success, error }) =>
    toast.promise(promise, { pending, success, error }),
};

export default notify;
