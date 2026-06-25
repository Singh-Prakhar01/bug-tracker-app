import http from 'k6/http';

export let options = {
  vus: 50,          // number of users
  duration: '20s',  // test duration
};

export default function () {
  http.get('http://localhost:3000/dashboard');
}