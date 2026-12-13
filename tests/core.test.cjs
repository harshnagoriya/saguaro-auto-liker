const test=require('node:test');
const assert=require('node:assert/strict');
const {visibleArea,currentPost,exactLikeButton,formatTime}=require('../src/core.js');
const post=(rect,buttons=[])=>({getBoundingClientRect:()=>rect,querySelectorAll:()=>buttons});
const button=(label,svg=null,disabled=false)=>({disabled,getAttribute:k=>k==='aria-label'?label:null,querySelector:()=>svg&&({getAttribute:()=>svg})});
test('viewport intersection excludes offscreen posts and selects largest visible post',()=>{
 const a=post({left:0,right:100,top:200,bottom:300}),b=post({left:0,right:100,top:20,bottom:80}),c=post({left:0,right:100,top:-50,bottom:20});
 assert.equal(visibleArea(a.getBoundingClientRect(),100,100),0);
 assert.equal(currentPost([a,b,c],100,100),b);
 assert.equal(currentPost([a],100,100),null);
});
test('exact Like label only; reject Unlike, disabled, and ambiguous controls',()=>{
 const like=button('Like'),unlike=button('Unlike');
 assert.equal(exactLikeButton(post({},[unlike,like])),like);
 assert.equal(exactLikeButton(post({},[unlike])),null);
 assert.equal(exactLikeButton(post({},[button('Like',null,true)])),null);
 assert.equal(exactLikeButton(post({},[like,button(null,'Like')])),null);
 assert.equal(exactLikeButton(post({},[button('Unlike','Like')])),null);
});
test('session time formatting',()=>{assert.equal(formatTime(65000),'01:05');assert.equal(formatTime(-1),'00:00');});

test('visible candidate search does not ignore a smaller visible post or retry a requested one',()=>{
 const {visibleLikeCandidate}=require('../src/core.js');
 const rect={left:0,right:100,top:20,bottom:80};
 const hidden={left:0,right:100,top:150,bottom:180};
 const large=post({left:0,right:100,top:0,bottom:100},[]);
 const like=Object.assign(button('Like'),{getBoundingClientRect:()=>rect});
 const small=post(rect,[like]);
 const offscreen=post(hidden,[like]);
 const requested=new WeakSet();
 assert.deepEqual(visibleLikeCandidate([large,offscreen,small],100,100,requested),{post:small,button:like});
 requested.add(small);
 assert.equal(visibleLikeCandidate([large,offscreen,small],100,100,requested),null);
});
test('visible post with offscreen Like control is not clicked',()=>{
 const {visibleLikeCandidate}=require('../src/core.js');
 const like=Object.assign(button('Like'),{getBoundingClientRect:()=>({left:0,right:100,top:101,bottom:120})});
 const visible=post({left:0,right:100,top:0,bottom:100},[like]);
 assert.equal(visibleLikeCandidate([visible],100,100,new WeakSet()),null);
});
