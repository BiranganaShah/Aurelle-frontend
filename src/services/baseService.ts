import type { AxiosInstance, AxiosResponse } from 'axios';
import api from '../helper/axios';


export abstract class BaseService {
  protected readonly http: AxiosInstance;
  protected readonly endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
    this.http = api;
  }

  protected getData<T>(response: AxiosResponse<T>): T {
    return response.data;
  }
}
