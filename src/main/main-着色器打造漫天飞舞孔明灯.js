import * as THREE from "three";
import gsap from "gsap";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader";  // 用于加载hdr纹理
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";  // 用于加载gltf模型
import vertexShader from "../shader/flylight/vertex.glsl?raw";
import fragmentShader from "../shader/flylight/fragment.glsl?raw";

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
camera.aspect = window.innerWidth / window.innerHeight;  // 设置相机宽高比
camera.updateProjectionMatrix();  // 更新相机投影矩阵
scene.add(camera);

// 创建纹理加载器
const rgbeLoader = new RGBELoader();
rgbeLoader.loadAsync("/assets/2k.hdr").then((texture) => {
    texture.mapping = THREE.EquirectangularReflectionMapping;  // 球面映射成环境贴图
    scene.background = texture;  // 用 HDR 当背景（天空盒）
    scene.environment = texture;  // 用 HDR 当环境光照（PBR 材质会用到）
});

// 创建着色器材质;
const shaderMaterial = new THREE.ShaderMaterial({
    vertexShader: vertexShader,
    fragmentShader: fragmentShader,
    side: THREE.DoubleSide,
});

// 初始化渲染器
const renderer = new THREE.WebGLRenderer({ alpha: true });  // 创建 WebGL 渲染器，alpha=true 允许运行在透明背景之上
renderer.outputColorSpace = THREE.SRGBColorSpace;  // 设置输出的编码格式
renderer.toneMapping = THREE.ACESFilmicToneMapping;  // 设置使用的hdr高动态范围映射方式，使用 ACES 色调映射
renderer.toneMappingExposure = 0.2;  // 设置曝光等级
renderer.setSize(window.innerWidth, window.innerHeight);  // 设置渲染尺寸大小

// 加载模型
const gltfLoader = new GLTFLoader();
let LightBox = null;
gltfLoader.load("/assets/model/flyLight.glb", (gltf) => {
    // console.log(gltf);
    // scene.add(gltf.scene);
    LightBox = gltf.scene.children[0];
    LightBox.material = shaderMaterial;

    // 克隆多个灯笼
    for (let i = 0; i < 10; i++) {
        let flyLight = gltf.scene.clone(true);  // 深度克隆整个模型层级
        let x = (Math.random() - 0.5) * 300;  // 随机 X
        let z = (Math.random() - 0.5) * 300;  // 随机 Z
        let y = Math.random() * 60 + 25;  // 随机 Y（在 25~85 之间）
        flyLight.position.set(x, y, z);  // 把克隆放到随机位置
        gsap.to(flyLight.rotation, {  // 让克隆自己旋转
            y: 2 * Math.PI,  // 绕 Y 轴转一圈
            duration: 10 + Math.random() * 30,  // 10~40秒转一圈
            repeat: -1,  // 无限重复
        });
        gsap.to(flyLight.position, {  // 让位置上下/左右轻微浮动
            x: "+=" + Math.random() * 5,  // 目标位置相对当前偏移
            y: "+=" + Math.random() * 20,
            yoyo: true,  // 往返运动
            duration: 5 + Math.random() * 10,  // 5~15秒到达目标位置
            repeat: -1,  // 无限重复
        });
        scene.add(flyLight);  // 把克隆添加到场景
    }
});

// 监听屏幕大小改变的变化，设置渲染的尺寸
window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;  //  设置宽高比
    camera.updateProjectionMatrix();  // 更新相机的投影矩阵

    renderer.setSize(window.innerWidth, window.innerHeight);  //  设置渲染器的尺寸
    renderer.setPixelRatio(window.devicePixelRatio);  // 设置渲染器的像素比
});

// 将渲染器添加到body
document.body.appendChild(renderer.domElement);

// 初始化控制器
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;  // 设置阻尼
controls.autoRotate = true;  // 启动自动旋转
controls.autoRotateSpeed = 0.1;  // 设置自动旋转速度
controls.maxPolarAngle = (Math.PI / 3) * 2;  // 设置垂直旋转的最大角度
controls.minPolarAngle = (Math.PI / 3) * 2;  // 设置垂直旋转的最小角度

function animate(t) {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

animate();
