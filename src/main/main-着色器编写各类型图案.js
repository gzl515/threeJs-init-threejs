import * as THREE from "three";
import * as dat from "dat.gui";
import gsap from "gsap";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";  // 轨道控制器
import deepVertexShader from "../shader/deep/vertex.glsl?raw";
import deepFragmentShader from "../shader/deep/fragment.glsl?raw";

// 创建gui对象
const gui = new dat.GUI();

// 初始化场景
const scene = new THREE.Scene();

// 创建透视相机
const camera = new THREE.PerspectiveCamera(
    90,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.set(0, 0, 2);  // 设置相机位置
camera.aspect = window.innerWidth / window.innerHeight;  // 设置宽高比
camera.updateProjectionMatrix();  // 更新投影矩阵
scene.add(camera);

// 加入辅助轴，帮助我们查看三维坐标轴
const axesHelper = new THREE.AxesHelper(5);  // 参数表示轴的长度
scene.add(axesHelper);

// 创建纹理加载器对象
const textureLoader = new THREE.TextureLoader();
const texture = textureLoader.load("/textures/ca.jpeg");

const params = {
    uFrequency: 10,
    uScale: 0.1,
};

// 创建着色器材质
/**
 * vec4(position, 1.0)
 * position 是 顶点坐标，来自几何体（比如 PlaneGeometry）内部定义的点。
 * 这些点最初在 模型空间(Model Space)，也就是“物体自己的坐标系”。
 * 
 * modelMatrix * vec4(position, 1.0)
 * 物体可能被平移、旋转、缩放，这些变化由 modelMatrix 处理。
 * 例子：一个立方体默认中心在(0, 0, 0)，如果你把它移到(5, 2, 0)，modelMatrix 就会把每个点坐标加上这个偏移。
 * modelMatrix：把顶点从 模型空间 → 世界空间。
 * 
 * viewMatrix * (...)
 * viewMatrix：把顶点从 世界空间 → 相机空间(View Space)。
 * 就是站在相机的角度看，把“世界里的物体”转换成“相机眼中的坐标”。
 * 例子：如果相机在(0, 0, 10)，它看到的立方体需要换算到“眼睛为原点”的坐标系。
 * 
 * projectionMatrix * (...)
 * projectionMatrix：把顶点从 相机空间 → 裁剪空间(Clip Space)。
 * 这是「投影」的过程，让 3D 点变成 2D 屏幕上的位置。
 * 常见两种投影：
 * 透视投影（近大远小，符合人眼观察）
 * 正交投影（物体不随远近缩放）
 * 
 * 最终：gl_Position
 * gl_Position 是 GLSL 内置变量，存放「顶点在裁剪空间的位置」。
 * GPU 根据它，把三角形光栅化成像素，再交给片元着色器上色。
 * 
 * 总结一下：
 * projectionMatrix * viewMatrix * modelMatrix * position
 * 就是一个 坐标变换链：
 * 模型空间 → 世界空间 → 相机空间 → 裁剪空间(最后映射到屏幕)
 */
// 着色器材质
const shaderMaterial = new THREE.ShaderMaterial({
    vertexShader: deepVertexShader,
    fragmentShader: deepFragmentShader,
    // wireframe: true,  // 线框模式
    side: THREE.DoubleSide,
    transparent: true,
    uniforms: {
        uColor: {
            value: new THREE.Color("purple"),
        },
        // 波浪的频率
        uFrequency: {
            value: params.uFrequency,
        },
        // 波浪的幅度
        uScale: {
            value: params.uScale,
        },
        // 动画时间
        uTime: {
            value: 0,
        },
        uTexture: {
            value: texture,
        },
    },
});

// 添加控件
gui
    .add(params, "uFrequency")
    .min(0)
    .max(50)
    .step(0.1)
    .onChange((value) => {
        shaderMaterial.uniforms.uFrequency.value = value;
    });

gui
    .add(params, "uScale")
    .min(0)
    .max(1)
    .step(0.01)
    .onChange((value) => {
        shaderMaterial.uniforms.uScale.value = value;
    });

// 创建平面
const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1, 64, 64),
    shaderMaterial,
);
scene.add(floor);

// 初始化渲染器
const renderer = new THREE.WebGLRenderer({ alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);  // 设置渲染尺寸大小

// 监听屏幕大小改变的变化，设置渲染的尺寸
window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;  // 重新计算宽高比
    camera.updateProjectionMatrix();  // 必须要更新投影矩阵

    renderer.setSize(window.innerWidth, window.innerHeight);  // 设置渲染尺寸大小
    renderer.setPixelRatio(window.devicePixelRatio);  // 解决锯齿问题
});

// 将渲染器添加到body
document.body.appendChild(renderer.domElement);

// 初始化控制器
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;  // 设置控制器阻尼

const clock = new THREE.Clock();
function animate(t) {
    const elapsedTime = clock.getElapsedTime();  // 获取时钟运行的总时长
    shaderMaterial.uniforms.uTime.value = elapsedTime;
    requestAnimationFrame(animate);  // 循环渲染
    renderer.render(scene, camera);  // 使用渲染器，通过相机将场景渲染出来
    // controls.update();               // 更新控制器
}

animate();
