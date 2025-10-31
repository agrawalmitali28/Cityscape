let scene, camera, renderer;
let moveForward = false, moveBackward = false, moveLeft = false, moveRight = false;
let isJumping = false, isRunning = false;
let velocity = new THREE.Vector3();
let direction = new THREE.Vector3();
let verticalVelocity = 0;
const gravity = -0.02;
const jumpStrength = 0.5;

let mouseX = 0, mouseY = 0;
let targetRotationX = 0, targetRotationY = 0;

init();
animate();

function init() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);
    scene.fog = new THREE.Fog(0x87CEEB, 50, 200);
    
    // Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 2, 10);
    
    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(renderer.domElement);
    
    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(50, 100, 50);
    dirLight.castShadow = true;
    dirLight.shadow.camera.left = -100;
    dirLight.shadow.camera.right = 100;
    dirLight.shadow.camera.top = 100;
    dirLight.shadow.camera.bottom = -100;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    scene.add(dirLight);
    
    // Ground
    const groundGeo = new THREE.PlaneGeometry(200, 200);
    const groundMat = new THREE.MeshLambertMaterial({ color: 0x3a8c3a });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    
    // Create city
    createRoads();
    createBuildings();
    createHouses();
    createMarket();
    createTrees();
    createStreetLights();
    createPark();
    
    // Event listeners
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('mousemove', onMouseMove);
    window.addEventListener('resize', onWindowResize);
    
    // Pointer lock
    renderer.domElement.addEventListener('click', () => {
        renderer.domElement.requestPointerLock();
    });
}

function createRoads() {
    const roadMat = new THREE.MeshLambertMaterial({ color: 0x333333 });
    const lineMat = new THREE.MeshLambertMaterial({ color: 0xffff00 });
    
    // Main roads
    for (let i = -80; i <= 80; i += 40) {
        // Horizontal roads
        const road = new THREE.Mesh(new THREE.BoxGeometry(200, 0.1, 8), roadMat);
        road.position.set(0, 0.05, i);
        road.receiveShadow = true;
        scene.add(road);
        
        // Road lines
        for (let j = -90; j < 90; j += 10) {
            const line = new THREE.Mesh(new THREE.BoxGeometry(4, 0.12, 0.3), lineMat);
            line.position.set(j, 0.06, i);
            scene.add(line);
        }
        
        // Vertical roads
        const vRoad = new THREE.Mesh(new THREE.BoxGeometry(8, 0.1, 200), roadMat);
        vRoad.position.set(i, 0.05, 0);
        vRoad.receiveShadow = true;
        scene.add(vRoad);
        
        // Vertical road lines
        for (let j = -90; j < 90; j += 10) {
            const line = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 4), lineMat);
            line.position.set(i, 0.06, j);
            scene.add(line);
        }
    }
}

function createBuildings() {
    const positions = [
        [-60, 60], [-60, 20], [-60, -20], [-60, -60],
        [60, 60], [60, 20], [60, -20], [60, -60],
        [-20, 60], [20, 60], [-20, -60], [20, -60]
    ];
    
    positions.forEach(([x, z]) => {
        const height = 15 + Math.random() * 25;
        const width = 12 + Math.random() * 8;
        const depth = 12 + Math.random() * 8;
        
        const building = createBuilding(width, height, depth);
        building.position.set(x, height / 2, z);
        scene.add(building);
    });
}

function createBuilding(w, h, d) {
    const group = new THREE.Group();
    
    // Main structure
    const buildingGeo = new THREE.BoxGeometry(w, h, d);
    const buildingMat = new THREE.MeshLambertMaterial({ 
        color: new THREE.Color().setHSL(Math.random() * 0.1 + 0.5, 0.3, 0.6)
    });
    const building = new THREE.Mesh(buildingGeo, buildingMat);
    building.castShadow = true;
    building.receiveShadow = true;
    group.add(building);
    
    // Windows
    const windowMat = new THREE.MeshLambertMaterial({ color: 0x6699cc });
    const floors = Math.floor(h / 3);
    
    for (let i = 0; i < floors; i++) {
        for (let j = -1; j <= 1; j += 2) {
            for (let k = -1; k <= 1; k += 2) {
                const window = new THREE.Mesh(
                    new THREE.BoxGeometry(1.5, 1.5, 0.2),
                    windowMat
                );
                window.position.set(
                    j * (w / 2 - 1),
                    -h / 2 + 2 + i * 3,
                    k * (d / 2 + 0.1)
                );
                group.add(window);
            }
        }
    }
    
    return group;
}

function createHouses() {
    const positions = [
        [-30, 30], [-30, 10], [-30, -10], [-30, -30],
        [30, 30], [30, 10], [30, -10], [30, -30],
        [-10, 30], [10, 30], [-10, -30], [10, -30]
    ];
    
    positions.forEach(([x, z]) => {
        const house = createHouse();
        house.position.set(x, 0, z);
        scene.add(house);
    });
}

function createHouse() {
    const group = new THREE.Group();
    
    // House body
    const bodyGeo = new THREE.BoxGeometry(6, 5, 6);
    const bodyMat = new THREE.MeshLambertMaterial({ 
        color: new THREE.Color().setHSL(Math.random(), 0.5, 0.7)
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 2.5;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    
    // Roof
    const roofGeo = new THREE.ConeGeometry(5, 3, 4);
    const roofMat = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = 6.5;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    group.add(roof);
    
    // Door
    const doorGeo = new THREE.BoxGeometry(1.5, 2.5, 0.2);
    const doorMat = new THREE.MeshLambertMaterial({ color: 0x654321 });
    const door = new THREE.Mesh(doorGeo, doorMat);
    door.position.set(0, 1.25, 3.1);
    group.add(door);
    
    return group;
}

function createMarket() {
    const marketGroup = new THREE.Group();
    
    // Market stalls
    for (let i = 0; i < 3; i++) {
        const stall = createStall();
        stall.position.set(-50 + i * 10, 0, 0);
        marketGroup.add(stall);
    }
    
    scene.add(marketGroup);
}

function createStall() {
    const group = new THREE.Group();
    
    // Base
    const baseGeo = new THREE.BoxGeometry(5, 3, 4);
    const baseMat = new THREE.MeshLambertMaterial({ color: 0xD2691E });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 1.5;
    base.castShadow = true;
    group.add(base);
    
    // Awning
    const awningGeo = new THREE.BoxGeometry(6, 0.2, 5);
    const awningMat = new THREE.MeshLambertMaterial({ 
        color: new THREE.Color().setHSL(Math.random(), 0.8, 0.5)
    });
    const awning = new THREE.Mesh(awningGeo, awningMat);
    awning.position.y = 3.5;
    awning.castShadow = true;
    group.add(awning);
    
    return group;
}

function createTrees() {
    for (let i = 0; i < 50; i++) {
        const tree = createTree();
        let x, z;
        
        // Place trees away from roads
        do {
            x = (Math.random() - 0.5) * 180;
            z = (Math.random() - 0.5) * 180;
        } while (
            (Math.abs(x) < 10 || (Math.abs(x - 40) < 10 || Math.abs(x + 40) < 10 || Math.abs(x - 80) < 10 || Math.abs(x + 80) < 10)) &&
            (Math.abs(z) < 10 || (Math.abs(z - 40) < 10 || Math.abs(z + 40) < 10 || Math.abs(z - 80) < 10 || Math.abs(z + 80) < 10))
        );
        
        tree.position.set(x, 0, z);
        scene.add(tree);
    }
}

function createTree() {
    const group = new THREE.Group();
    
    // Trunk
    const trunkGeo = new THREE.CylinderGeometry(0.3, 0.4, 4, 8);
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 2;
    trunk.castShadow = true;
    group.add(trunk);
    
    // Foliage
    const foliageGeo = new THREE.SphereGeometry(2, 8, 8);
    const foliageMat = new THREE.MeshLambertMaterial({ color: 0x228B22 });
    const foliage = new THREE.Mesh(foliageGeo, foliageMat);
    foliage.position.y = 5;
    foliage.castShadow = true;
    group.add(foliage);
    
    return group;
}

function createStreetLights() {
    const positions = [
        [-80, -80], [-80, -40], [-80, 0], [-80, 40], [-80, 80],
        [80, -80], [80, -40], [80, 0], [80, 40], [80, 80],
        [-40, -80], [0, -80], [40, -80],
        [-40, 80], [0, 80], [40, 80]
    ];
    
    positions.forEach(([x, z]) => {
        const light = createStreetLight();
        light.position.set(x, 0, z);
        scene.add(light);
    });
}

function createStreetLight() {
    const group = new THREE.Group();
    
    // Pole
    const poleGeo = new THREE.CylinderGeometry(0.15, 0.15, 8, 8);
    const poleMat = new THREE.MeshLambertMaterial({ color: 0x555555 });
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.y = 4;
    pole.castShadow = true;
    group.add(pole);
    
    // Light
    const lightGeo = new THREE.SphereGeometry(0.5, 8, 8);
    const lightMat = new THREE.MeshLambertMaterial({ 
        color: 0xffff99,
        emissive: 0xffff00,
        emissiveIntensity: 0.5
    });
    const light = new THREE.Mesh(lightGeo, lightMat);
    light.position.y = 8;
    group.add(light);
    
    return group;
}

function createPark() {
    // Park benches
    for (let i = 0; i < 4; i++) {
        const bench = createBench();
        bench.position.set(-70 + i * 15, 0, -70);
        scene.add(bench);
    }
}

function createBench() {
    const group = new THREE.Group();
    
    const seatGeo = new THREE.BoxGeometry(3, 0.3, 1);
    const benchMat = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
    const seat = new THREE.Mesh(seatGeo, benchMat);
    seat.position.y = 1;
    seat.castShadow = true;
    group.add(seat);
    
    const backGeo = new THREE.BoxGeometry(3, 1.5, 0.2);
    const back = new THREE.Mesh(backGeo, benchMat);
    back.position.set(0, 1.5, -0.4);
    back.castShadow = true;
    group.add(back);
    
    return group;
}

function onKeyDown(e) {
    switch(e.code) {
        case 'KeyW': moveForward = true; break;
        case 'KeyS': moveBackward = true; break;
        case 'KeyA': moveLeft = true; break;
        case 'KeyD': moveRight = true; break;
        case 'Space': 
            if (!isJumping) {
                verticalVelocity = jumpStrength;
                isJumping = true;
            }
            break;
        case 'ShiftLeft': isRunning = true; break;
    }
}

function onKeyUp(e) {
    switch(e.code) {
        case 'KeyW': moveForward = false; break;
        case 'KeyS': moveBackward = false; break;
        case 'KeyA': moveLeft = false; break;
        case 'KeyD': moveRight = false; break;
        case 'ShiftLeft': isRunning = false; break;
    }
}

function onMouseMove(e) {
    if (document.pointerLockElement === renderer.domElement) {
        targetRotationY -= e.movementX * 0.002;
        targetRotationX -= e.movementY * 0.002;
        targetRotationX = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, targetRotationX));
    }
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    
    // Movement
    const speed = isRunning ? 0.3 : 0.15;
    
    direction.z = Number(moveForward) - Number(moveBackward);
    direction.x = Number(moveRight) - Number(moveLeft);
    direction.normalize();
    
    if (moveForward || moveBackward) {
        velocity.z = direction.z * speed;
    } else {
        velocity.z = 0;
    }
    
    if (moveLeft || moveRight) {
        velocity.x = direction.x * speed;
    } else {
        velocity.x = 0;
    }
    
    // Apply rotation
    camera.rotation.y += (targetRotationY - camera.rotation.y) * 0.1;
    camera.rotation.x += (targetRotationX - camera.rotation.x) * 0.1;
    
    // Move camera
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    
    camera.position.add(forward.multiplyScalar(velocity.z));
    camera.position.add(right.multiplyScalar(velocity.x));
    
    // Gravity and jumping
    verticalVelocity += gravity;
    camera.position.y += verticalVelocity;
    
    if (camera.position.y <= 2) {
        camera.position.y = 2;
        verticalVelocity = 0;
        isJumping = false;
    }
    
    // Boundaries
    camera.position.x = Math.max(-95, Math.min(95, camera.position.x));
    camera.position.z = Math.max(-95, Math.min(95, camera.position.z));
    
    renderer.render(scene, camera);
}