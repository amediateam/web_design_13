'use client';
import {useState} from 'react';
import {selectIndex} from '../utils/interactionState.js';
export function useSelection(count){const [index,setIndex]=useState(0);return [index,value=>setIndex(current=>selectIndex(current,value,count))]}
