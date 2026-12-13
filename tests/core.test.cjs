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
