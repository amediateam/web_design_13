'use client';
import {useState} from 'react';
// TODO: inferred from build — local state only.
export function useSelection(count){const [index,setIndex]=useState(0);return [index,value=>{if(Number.isInteger(value)&&value>=0&&value<count)setIndex(value)}]}