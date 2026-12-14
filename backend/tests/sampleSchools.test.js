import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupSampleSchools, sampleSchoolsForMarketer } from '../src/services/sampleSchoolService.js';

test('visited school options include historical schools, deduplicate IDs and keep the latest contact details', () => {
  const schools = groupSampleSchools([
    { schoolIds: ['a'], schoolNames: ['School A'], principalName: 'Old principal', phone: '111', createdAt: {seconds:100}, image:'private-photo' },
    { schoolIds: ['a'], schoolNames: ['School A'], principalName: 'New principal', phone: '', cityName:'Lahore', createdAt:{seconds:200} },
    { schoolName:'Historical School', cityName:'Karachi', phone:'222', createdAt:'2001-01-01' },
    { schoolIds:['b','c'],schoolNames:['School B','School C'], phone:'333' }
  ]);
  assert.equal(schools.length,4);
  const school=schools.find(item=>item.schoolId==='a');
  assert.equal(school.principalName,'New principal');assert.equal(school.phone,'111');
  assert.ok(schools.some(item=>item.schoolName==='Historical School'));
  assert.ok(schools.every(item=>!('image' in item)));
});

test('same-named schools in different locations remain separate and blank schools are skipped',()=>{
 const rows=groupSampleSchools([{schoolName:'School',cityName:'Lahore'},{schoolName:'School',cityName:'Karachi'},{schoolName:'   '}]);
 assert.equal(rows.length,2);
});

test('sample school query uses only the signed-in marketer and projects contact fields without photos',async()=>{
 const calls=[];const query={where(...args){calls.push(args);return this},select(...fields){calls.push(fields);return this},async get(){return {docs:[]}}};
 const store={collection(name){assert.equal(name,'visits');return query}};
 assert.deepEqual(await sampleSchoolsForMarketer('own@example.test',store),[]);
 assert.deepEqual(calls[0],['marketerEmail','==','own@example.test']);
 assert.ok(!calls[1].includes('image'));assert.ok(calls[1].includes('principalName'));
});
