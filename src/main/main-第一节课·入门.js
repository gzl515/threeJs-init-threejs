import * as THREE from 'three';
// 导入轨道控制器
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
// 导入GUI库
import { GUI } from 'three/examples/jsm/libs/lil-gui.module.min.js';

function main() {
    const canvas = document.querySelector('#app');

    // 创建渲染器
    const renderer = new THREE.WebGLRenderer({ antialias: true, canvas });
    renderer.setSize(window.innerWidth, window.innerHeight);

    // 创建相机
    const fov = 75;  // 视角范围
    const aspect = window.innerWidth / window.innerHeight;  // canvas 宽高比
    const near = 0.1;  // 相机近端面
    const far = 5;  // 相机远端面
    const camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
    camera.position.z = 2;  // 设置相机位置

    // 创建场景
    const scene = new THREE.Scene();

    // 添加光源
    {
        const color = 0xFFFFFF;
        const intensity = 3;
        const light = new THREE.DirectionalLight(color, intensity);
        light.position.set(- 1, 2, 4);
        scene.add(light);
    }

    // 创建几何体
    const boxWidth = 1;
    const boxHeight = 1;
    const boxDepth = 1;
    const geometry = new THREE.BoxGeometry(boxWidth, boxHeight, boxDepth);
    console.log('geometry:', geometry);

    // 创建材质
    const material = new THREE.MeshPhongMaterial({ color: 0x44aa88 });

    // 创建网格模型
    const cube = new THREE.Mesh(geometry, material);
    // cube.position.set(1, 0, 0); // 设置网格模型位置
    // cube.scale.set(0.5, 0.5, 0.5); // 缩放网格模型

    // 将网格模型添加到场景中
    scene.add(cube);

    // 添加轨道控制器
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;  // 启用阻尼
    controls.dampingFactor = 0.01;  // 阻尼系数

    // 添加坐标轴辅助工具
    const axesHelper = new THREE.AxesHelper(5);
    scene.add(axesHelper);

    // 渲染场景
    function render(time) {
        // time *= 0.001;  // 转换为秒
        // cube.rotation.x = time;
        // cube.rotation.y = time;

        controls.update();  // 更新控制器
        renderer.render(scene, camera);  // 渲染场景和相机
        requestAnimationFrame(render);  // 继续渲染下一帧
    }

    // 启动渲染循环
    requestAnimationFrame(render);

    // 自适应窗口大小
    window.addEventListener('resize', () => {
        renderer.setSize(window.innerWidth, window.innerHeight); // 更新渲染器大小
        camera.aspect = window.innerWidth / window.innerHeight;  // 更新相机的宽高比
        camera.updateProjectionMatrix();  // 更新相机投影矩阵
    });

    // 添加GUI控制面板
    {
        const gui = new GUI();
        gui.add(cube.scale, 'x', 0.1, 3, 0.1).name('Scale X');
        gui.add(cube.scale, 'y', 0.1, 3, 0.1).name('Scale Y');
        gui.add(cube.scale, 'z', 0.1, 3, 0.1).name('Scale Z');
        const cubeFolder = gui.addFolder('Cube');
        cubeFolder.add(cube.position, 'x', -5, 5, 0.1).name('Position X');
        cubeFolder.add(cube.position, 'y', -5, 5, 0.1).name('Position Y');
        cubeFolder.add(cube.position, 'z', -5, 5, 0.1).name('Position Z');
    }

    // 集合体顶点与索引的BufferGeometry示例
    {
        const bfgeometry = new THREE.BufferGeometry();
        bfgeometry.addGroup(0, 3, 0); // 添加一个组，渲染时会渲染这个组
        bfgeometry.addGroup(3, 3, 1); // 添加第二个组，渲染时会渲染这个组
        const vertices = new Float32Array([
            -1.0, -1.0, 1.0, // v0
            1.0, -1.0, 1.0, // v1
            1.0, 1.0, 1.0, // v2
            -1.0, 1.0, 1.0, // v3
        ]);
        const indices = [
            0, 1, 2,
            2, 3, 0,
        ];
        bfgeometry.setIndex(indices);
        bfgeometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
        const bfmaterial1 = new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide });
        const bfmaterial2 = new THREE.MeshBasicMaterial({ color: 0x00ff00, side: THREE.DoubleSide });
        console.log('bfgeometry', bfgeometry);
        const mesh = new THREE.Mesh(bfgeometry, [bfmaterial1, bfmaterial2]);
        scene.add(mesh);
    }
}

main();
