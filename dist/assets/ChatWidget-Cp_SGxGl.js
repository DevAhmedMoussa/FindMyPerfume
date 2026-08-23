import{_ as R,g as k,a as U,b as F,F as M,c as $,C as G,r as C,d as f,u as H,j as c,L as J}from"./index-BnKFy9N-.js";/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const V="type.googleapis.com/google.protobuf.Int64Value",K="type.googleapis.com/google.protobuf.UInt64Value";function O(e,t){const n={};for(const r in e)e.hasOwnProperty(r)&&(n[r]=t(e[r]));return n}function y(e){if(e==null)return null;if(e instanceof Number&&(e=e.valueOf()),typeof e=="number"&&isFinite(e)||e===!0||e===!1||Object.prototype.toString.call(e)==="[object String]")return e;if(e instanceof Date)return e.toISOString();if(Array.isArray(e))return e.map(t=>y(t));if(typeof e=="function"||typeof e=="object")return O(e,t=>y(t));throw new Error("Data cannot be encoded in JSON: "+e)}function b(e){if(e==null)return e;if(e["@type"])switch(e["@type"]){case V:case K:{const t=Number(e.value);if(isNaN(t))throw new Error("Data cannot be decoded from JSON: "+e);return t}default:throw new Error("Data cannot be decoded from JSON: "+e)}return Array.isArray(e)?e.map(t=>b(t)):typeof e=="function"||typeof e=="object"?O(e,t=>b(t)):e}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const v="functions";/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const I={OK:"ok",CANCELLED:"cancelled",UNKNOWN:"unknown",INVALID_ARGUMENT:"invalid-argument",DEADLINE_EXCEEDED:"deadline-exceeded",NOT_FOUND:"not-found",ALREADY_EXISTS:"already-exists",PERMISSION_DENIED:"permission-denied",UNAUTHENTICATED:"unauthenticated",RESOURCE_EXHAUSTED:"resource-exhausted",FAILED_PRECONDITION:"failed-precondition",ABORTED:"aborted",OUT_OF_RANGE:"out-of-range",UNIMPLEMENTED:"unimplemented",INTERNAL:"internal",UNAVAILABLE:"unavailable",DATA_LOSS:"data-loss"};class h extends M{constructor(t,n,r){super(`${v}/${t}`,n||""),this.details=r}}function B(e){if(e>=200&&e<300)return"ok";switch(e){case 0:return"internal";case 400:return"invalid-argument";case 401:return"unauthenticated";case 403:return"permission-denied";case 404:return"not-found";case 409:return"aborted";case 429:return"resource-exhausted";case 499:return"cancelled";case 500:return"internal";case 501:return"unimplemented";case 503:return"unavailable";case 504:return"deadline-exceeded"}return"unknown"}function X(e,t){let n=B(e),r=n,s;try{const a=t&&t.error;if(a){const o=a.status;if(typeof o=="string"){if(!I[o])return new h("internal","internal");n=I[o],r=o}const l=a.message;typeof l=="string"&&(r=l),s=a.details,s!==void 0&&(s=b(s))}}catch{}return n==="ok"?null:new h(n,r,s)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Y{constructor(t,n,r){this.auth=null,this.messaging=null,this.appCheck=null,this.auth=t.getImmediate({optional:!0}),this.messaging=n.getImmediate({optional:!0}),this.auth||t.get().then(s=>this.auth=s,()=>{}),this.messaging||n.get().then(s=>this.messaging=s,()=>{}),this.appCheck||r.get().then(s=>this.appCheck=s,()=>{})}async getAuthToken(){if(this.auth)try{const t=await this.auth.getToken();return t==null?void 0:t.accessToken}catch{return}}async getMessagingToken(){if(!(!this.messaging||!("Notification"in self)||Notification.permission!=="granted"))try{return await this.messaging.getToken()}catch{return}}async getAppCheckToken(t){if(this.appCheck){const n=t?await this.appCheck.getLimitedUseToken():await this.appCheck.getToken();return n.error?null:n.token}return null}async getContext(t){const n=await this.getAuthToken(),r=await this.getMessagingToken(),s=await this.getAppCheckToken(t);return{authToken:n,messagingToken:r,appCheckToken:s}}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const E="us-central1";function z(e){let t=null;return{promise:new Promise((n,r)=>{t=setTimeout(()=>{r(new h("deadline-exceeded","deadline-exceeded"))},e)}),cancel:()=>{t&&clearTimeout(t)}}}class q{constructor(t,n,r,s,a=E,o){this.app=t,this.fetchImpl=o,this.emulatorOrigin=null,this.contextProvider=new Y(n,r,s),this.cancelAllRequests=new Promise(l=>{this.deleteService=()=>Promise.resolve(l())});try{const l=new URL(a);this.customDomain=l.origin+(l.pathname==="/"?"":l.pathname),this.region=E}catch{this.customDomain=null,this.region=a}}_delete(){return this.deleteService()}_url(t){const n=this.app.options.projectId;return this.emulatorOrigin!==null?`${this.emulatorOrigin}/${n}/${this.region}/${t}`:this.customDomain!==null?`${this.customDomain}/${t}`:`https://${this.region}-${n}.cloudfunctions.net/${t}`}}function W(e,t,n){e.emulatorOrigin=`http://${t}:${n}`}function Q(e,t,n){return(r=>ee(e,t,r,{}))}async function Z(e,t,n,r){n["Content-Type"]="application/json";let s;try{s=await r(e,{method:"POST",body:JSON.stringify(t),headers:n})}catch{return{status:0,json:null}}let a=null;try{a=await s.json()}catch{}return{status:s.status,json:a}}function ee(e,t,n,r){const s=e._url(t);return te(e,s,n,r)}async function te(e,t,n,r){n=y(n);const s={data:n},a={},o=await e.contextProvider.getContext(r.limitedUseAppCheckTokens);o.authToken&&(a.Authorization="Bearer "+o.authToken),o.messagingToken&&(a["Firebase-Instance-ID-Token"]=o.messagingToken),o.appCheckToken!==null&&(a["X-Firebase-AppCheck"]=o.appCheckToken);const l=r.timeout||7e4,d=z(l),u=await Promise.race([Z(t,s,a,e.fetchImpl),d.promise,e.cancelAllRequests]);if(d.cancel(),!u)throw new h("cancelled","Firebase Functions instance was deleted.");const g=X(u.status,u.json);if(g)throw g;if(!u.json)throw new h("internal","Response is not valid JSON object.");let p=u.json.data;if(typeof p>"u"&&(p=u.json.result),typeof p>"u")throw new h("internal","Response is missing data field.");return{data:b(p)}}const S="@firebase/functions",D="0.11.8";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ne="auth-internal",re="app-check-internal",se="messaging-internal";function ie(e,t){const n=(r,{instanceIdentifier:s})=>{const a=r.getProvider("app").getImmediate(),o=r.getProvider(ne),l=r.getProvider(se),d=r.getProvider(re);return new q(a,o,l,d,s,e)};$(new G(v,n,"PUBLIC").setMultipleInstances(!0)),C(S,D,t),C(S,D,"esm2017")}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function oe(e=F(),t=E){const r=R(k(e),v).getImmediate({identifier:t}),s=U("functions");return s&&ae(r,...s),r}function ae(e,t,n){W(k(e),t,n)}function ce(e,t,n){return Q(k(e),t)}ie(fetch.bind(self));function N(e){return/[؀-ۿ]/.test(e)}function de(){const[e,t]=f.useState(!1),[n,r]=f.useState([]),[s,a]=f.useState(""),[o,l]=f.useState(!1),d=f.useRef(null),{user:u}=H(),g=[...n].reverse().find(i=>i.role==="user"),p=N(g?g.content:s);f.useEffect(()=>{var i;(i=d.current)==null||i.scrollTo({top:d.current.scrollHeight,behavior:"smooth"})},[n,o]),f.useEffect(()=>{const i=()=>t(!0);return window.addEventListener("open-chat-widget",i),()=>window.removeEventListener("open-chat-widget",i)},[]);const x=async i=>{const m=(i??s).trim();if(!m||o)return;const T=[...n,{role:"user",content:m}];r(T),a(""),l(!0);try{const w=oe(),j=(await ce(w,"perfumeChat")({messages:T,uid:u==null?void 0:u.uid})).data.reply;r(L=>[...L,{role:"assistant",content:j}])}catch(w){console.error("Chat error:",w),r(A=>[...A,{role:"assistant",content:N(m)?"عذرًا، حدث خطأ. حاول مرة أخرى.":"Sorry, something went wrong. Please try again."}])}finally{l(!1)}},P=i=>{i.key==="Enter"&&(i.preventDefault(),x())},_=["Something light for summer","No vanilla at all","Under 1,000 EGP"];return c.jsxs("div",{className:"fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3.5",children:[e&&c.jsxs("div",{className:"w-[90vw] max-w-[376px] max-h-[70vh] bg-ink text-cream flex flex-col overflow-hidden font-sans",style:{animation:"panelIn .3s cubic-bezier(.2,.7,.2,1) both",boxShadow:"0 30px 70px -30px rgba(14,14,14,.6)"},children:[c.jsxs("div",{className:"flex items-center justify-between px-5 py-[18px] border-b border-cream/10",children:[c.jsxs("div",{children:[c.jsx("div",{className:"font-serif text-xl leading-[1.1]",children:"Perfume Assistant"}),c.jsx("div",{className:"text-[11.5px] opacity-45 mt-0.5",children:"Tell me what you like"})]}),c.jsx("button",{onClick:()=>t(!1),className:"cursor-pointer bg-transparent border-0 text-[#ff5f6d] text-[12.5px]",children:"close"})]}),c.jsxs("div",{ref:d,className:"flex-1 overflow-y-auto px-5 py-[18px] grid gap-[18px] content-start",children:[n.length===0&&c.jsx("p",{className:"font-serif italic font-light text-lg leading-[1.44] opacity-75",children:'Ask me things like "something fruity but not too sweet", or write to me in Arabic.'}),n.map((i,m)=>c.jsx("div",{dir:N(i.content)?"rtl":"ltr",children:i.role==="user"?c.jsx("div",{className:"font-serif italic font-light text-lg leading-[1.44] opacity-90",children:i.content}):c.jsx("div",{className:"border-l-2 border-red pl-3.5 text-sm leading-[1.7] opacity-80 whitespace-pre-wrap",children:i.content})},m)),o&&c.jsxs("div",{className:"flex items-center gap-2 text-[13px] opacity-50",children:[c.jsx(J,{className:"w-4 h-4 animate-spin text-red"}),"Thinking…"]})]}),n.length===0&&c.jsx("div",{className:"flex gap-[2px] flex-wrap px-5 pb-3",children:_.map(i=>c.jsx("button",{onClick:()=>x(i),className:"cursor-pointer bg-cream/[.07] border-0 px-3.5 py-2.5 text-[13px] text-cream transition-colors hover:bg-red",children:i},i))}),c.jsx("div",{dir:p?"rtl":"ltr",className:"px-5 pb-[18px]",children:c.jsxs("div",{className:"flex items-center gap-3 py-[11px] border-b border-cream/25",children:[c.jsx("input",{type:"text",value:s,onChange:i=>a(i.target.value),onKeyDown:P,placeholder:p?"اكتب رسالتك…":"type your message…",className:"flex-1 border-0 bg-transparent outline-none text-sm text-cream min-w-0"}),c.jsx("button",{onClick:()=>x(),disabled:o||!s.trim(),className:"cursor-pointer bg-transparent border-0 text-red disabled:opacity-30 text-[15px]","aria-label":"Send",children:"⟶"})]})})]}),c.jsx("button",{onClick:()=>t(i=>!i),className:"cursor-pointer border-0 bg-red text-white w-14 h-14 rounded-full flex items-center justify-center text-xl transition-all hover:bg-ink hover:-translate-y-0.5","aria-label":"Open perfume assistant",children:e?"×":"✦"})]})}export{de as default};
