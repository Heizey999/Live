import { FetchClient, Config } from 'coze-coding-dev-sdk';

const config = new Config();
const client = new FetchClient(config);

const url = 'http://y.saoju.net/yyj/?continueFlag=21dff0f24cffa78534b4e206dabcbae1&s_channel=4&s_trans=6112305297_';

console.log('正在获取网页内容...\n');

try {
  const response = await client.fetch(url);
  
  console.log('=== 网页基本信息 ===');
  console.log('标题:', response.title);
  console.log('URL:', response.url);
  console.log('状态:', response.status_code === 0 ? '成功' : '失败');
  console.log('文件类型:', response.filetype);
  console.log('\n');
  
  console.log('=== 网页内容 ===');
  
  // 提取所有文本内容
  const textContent = response.content
    .filter(item => item.type === 'text')
    .map(item => item.text)
    .join('\n');
  
  console.log(textContent);
  
  console.log('\n=== 网页中的链接 ===');
  const links = response.content.filter(item => item.type === 'link');
  links.forEach((link, i) => {
    console.log(`${i + 1}. ${link.url}`);
  });
  
} catch (error) {
  console.error('获取失败:', error.message);
}
