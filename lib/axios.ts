import axios from 'axios';

const api=axios.create({
    baseURL:'http://localhost:5000',
})

api.interceptors.request.use((config)=>{
    const accessToken=localStorage.getItem('accessToken');
    if(accessToken){
        config.headers.Authorization=`Bearer ${accessToken}`;
    }       
    return config;
})

api.interceptors.response.use((response)=>response,
async (error)=>{

    if(error.response?.status===401 && !error.config._isRetry){
        error.config._isRetry=true;

        try{
            const refreshToken=localStorage.getItem('refreshToken');
            const response=await axios.post('http://localhost:5000/api/auth/refresh',{
                refreshToken,
            }); 
            localStorage.setItem('accessToken',response.data.accessToken);
            error.config.headers.Authorization=`Bearer ${response.data.accessToken}`;
            return api.request(error.config);

        }catch(e){
            localStorage.clear();
            window.location.href='/login';
        }
            

    } 

    return Promise.reject(error);
}
);
export default api;