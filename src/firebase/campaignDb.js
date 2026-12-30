import {db as root,localMode as offline} from './firebaseConfig';
import {doc as ref,collection as list} from 'firebase/firestore';
import {campaign,named} from '../utils/campaignStorage';

export const localMode=offline || !!campaign.local;
export const db=localMode ? {localMode:true} : root;
const base=named?['campaigns',campaign.id]:[];
export const doc=(db,...path)=>ref(db,...base,...path);
export const collection=(db,...path)=>list(db,...base,...path);
