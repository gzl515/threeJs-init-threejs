// precision：精度限定,用来指定浮点数或整数的计算精度
// attribute：顶点属性变量,只在顶点着色器里用,不能在片元着色器中直接用.表示 从几何体传进来的数据（比如位置、法线、UV）
// uniform：全局一致变量,在顶点着色器和片元着色器都能用,值对所有顶点/片元都相同，不会随顶点变化
// varying：插值变量,在顶点着色器和片元着色器都能用,顶点着色器里计算好后传给片元着色器使用,会根据片元位置进行插值计算

precision lowp float;  // 精度声明
// highp  -2^16 - 2^16
// mediump -2^10 - 2^10
// lowp -2^8 - 2^8

attribute vec3 position;  // 顶点位置
attribute vec2 uv;  // 顶点的UV坐标

uniform mat4 modelMatrix;  // 模型矩阵
uniform mat4 viewMatrix;  // 视图矩阵
uniform mat4 projectionMatrix;  // 投影矩阵
uniform float uTime;  // 获取时间

varying vec2 vUv;  // 传递给片元着色器的UV坐标
varying float vElevation;  // 传递给片元着色器的高度值

void main() {
    vUv = uv;
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);  // 模型空间转世界空间
    // modelPosition.x += 1.0;  // x轴方向上平移1.0
    // modelPosition.z += 1.0;  // z轴方向上平移1.0

    // modelPosition.z += modelPosition.x;  // x轴方向上倾斜45度

    modelPosition.z = sin((modelPosition.x + uTime) * 10.0) * 0.05;  // x轴方向上波动
    modelPosition.z += sin((modelPosition.y + uTime) * 10.0) * 0.05;  // y轴方向上波动
    vElevation = modelPosition.z;  // 传递高度值给片元着色器

    gl_Position = projectionMatrix * viewMatrix * modelPosition;  // 世界空间转裁剪空间
}