import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  vus: 5,
  duration: '30s',
};

export default function () {
  let res1 = http.get('http://app:3000/');
  check(res1, { 'status is 200': (r) => r.status === 200 });
  
  let res2 = http.get('http://app:3000/process');
  check(res2, { 'status is 200': (r) => r.status === 200 });

  if (Math.random() < 0.2) {
    let res3 = http.get('http://app:3000/error');
    check(res3, { 'status is 500': (r) => r.status === 500 });
  }

  sleep(1);
}
