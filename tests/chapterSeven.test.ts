import {strict as assert} from 'node:assert'
import {chapterSeven} from '../src/data/chapterSeven'
import {bookMatch} from '../src/utils/bookAnswers'
const keys=['ბბბგბდგბაბ','აგდბბაგგგგ','ბგადბა']
const fields=['7/5','19/5','12/5','11/8','4 3/8','7/6','2 1/2','3/5','2/5','13/20','78','42','2','20','10']
chapterSeven.forEach(({questions},index)=>{
 assert.equal(questions.length,[10,10,12][index])
 assert.equal(questions.reduce((n,q)=>n+q.points,0),[10,10,20][index])
 const closed=questions.filter(q=>q.options)
 assert.equal(closed.map(q=>q.subInputs[0].correctValue).join(''),keys[index])
 assert.ok(closed.every(q=>q.options.length===4&&q.explanation))
 const open=questions.filter(q=>!q.options).flatMap(q=>q.subInputs)
 if(index===2)assert.equal(open.length,fields.length)
 open.forEach((s,i)=>{
 assert.ok(bookMatch(fields[i],s.correctValue,s.id))
 for(const bad of ['','0','-1','5/0','ABC','1 9/2'])assert.equal(bookMatch(bad,s.correctValue,s.id),false)
 })
})
assert.equal(bookMatch('2 3/6','2 1/2','fraction_q_9_2'),false)
assert.equal(bookMatch('35/8','4 3/8','fraction_q_8_2'),false)
console.log('VII • 32 questions / 40 points')
