from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import os
import json
import glob

app = Flask(__name__)
CORS(app)
BASE_PATH = "E:/Code/Git/code-skills"

# 获取所有项目目录
def get_project_folders():
    folders = []
    for item in os.listdir(BASE_PATH):
        item_path = os.path.join(BASE_PATH, item)
        if os.path.isdir(item_path) and item.startswith('00'):
            folders.append(item)
    return sorted(folders)

# 解析项目内容
def parse_project(project_name):
    project_path = os.path.join(BASE_PATH, project_name)
    if not os.path.exists(project_path):
        return None
    
    result = {
        'project_name': project_name,
        'story_text': '',
        'parts': []
    }
    
    # 读取 story.txt
    story_file = os.path.join(project_path, 'story.txt')
    if os.path.exists(story_file):
        with open(story_file, 'r', encoding='utf-8') as f:
            result['story_text'] = f.read()
    
    # 读取 parts 目录
    parts_dir = os.path.join(project_path, 'parts')
    if os.path.exists(parts_dir):
        # 获取所有 part_xxx_storyboard.json 文件
        json_files = sorted(glob.glob(os.path.join(parts_dir, 'part_*_storyboard.json')))
        
        for json_file in json_files:
            part_name = os.path.basename(json_file).replace('_storyboard.json', '')
            txt_file = os.path.join(parts_dir, f'{part_name}.txt')
            summary_file = os.path.join(parts_dir, f'{part_name}_summary.md')
            
            part_data = {
                'part_name': part_name,
                'json_data': {},
                'txt_content': '',
                'summary_content': ''
            }
            
            # 读取 JSON
            with open(json_file, 'r', encoding='utf-8') as f:
                part_data['json_data'] = json.load(f)
            
            # 读取 TXT
            if os.path.exists(txt_file):
                with open(txt_file, 'r', encoding='utf-8') as f:
                    part_data['txt_content'] = f.read()
            
            # 读取 Summary
            if os.path.exists(summary_file):
                with open(summary_file, 'r', encoding='utf-8') as f:
                    part_data['summary_content'] = f.read()
            
            result['parts'].append(part_data)
    
    return result

# API: 获取所有项目列表
@app.route('/api/projects', methods=['GET'])
def get_projects():
    projects = get_project_folders()
    return jsonify(projects)

# API: 获取项目详情
@app.route('/api/projects/<project_name>', methods=['GET'])
def get_project_detail(project_name):
    project_data = parse_project(project_name)
    if project_data is None:
        return jsonify({'error': 'Project not found'}), 404
    
    # 转换为前端期望的格式
    parts = [part['part_name'] for part in project_data['parts']]
    part_contents = {part['part_name']: part['txt_content'] for part in project_data['parts']}
    
    # 添加 storyboard 数据
    storyboards = {}
    for part in project_data['parts']:
        part_name = part['part_name']
        json_data = part['json_data']
        # 标准格式：包含 shots 数组的对象
        if isinstance(json_data, dict) and 'shots' in json_data:
            storyboards[part_name] = json_data['shots']
        # 兼容旧格式：直接是数组（错误格式，需要修复）
        elif isinstance(json_data, list):
            storyboards[part_name] = json_data
        # 其他格式
        else:
            storyboards[part_name] = json_data.get('storyboard', []) if isinstance(json_data, dict) else []
    
    return jsonify({
        'project_name': project_data['project_name'],
        'story_text': project_data['story_text'],
        'parts': parts,
        'part_contents': part_contents,
        'storyboards': storyboards
    })

# API: 获取指定 part 的 storyboard
@app.route('/api/projects/<project_name>/parts/<part_name>/storyboard', methods=['GET'])
def get_storyboard(project_name, part_name):
    json_file = os.path.join(BASE_PATH, project_name, 'parts', f'{part_name}_storyboard.json')
    if not os.path.exists(json_file):
        return jsonify({'error': 'Part not found'}), 404
    
    with open(json_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # 标准格式：包含 shots 数组的对象
    if isinstance(data, dict) and 'shots' in data:
        return jsonify(data['shots'])
    # 兼容旧格式：直接是数组（错误格式）
    elif isinstance(data, list):
        return jsonify(data)
    # 其他格式
    else:
        return jsonify(data.get('storyboard', []) if isinstance(data, dict) else [])

# API: 添加 storyboard 项
@app.route('/api/projects/<project_name>/parts/<part_name>/storyboard', methods=['POST'])
def add_storyboard_item(project_name, part_name):
    json_file = os.path.join(BASE_PATH, project_name, 'parts', f'{part_name}_storyboard.json')
    if not os.path.exists(json_file):
        return jsonify({'error': 'Part not found'}), 404
    
    with open(json_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    new_item = request.json
    
    # 标准格式：包含 shots 数组的对象
    if isinstance(data, dict) and 'shots' in data:
        data['shots'].append(new_item)
        storyboard = data['shots']
    # 兼容旧格式：直接是数组（需要转换为标准格式）
    elif isinstance(data, list):
        # 转换为标准格式
        data = {
            'story_part': part_name,
            'story_title': project_name.split('_')[1] if '_' in project_name else project_name,
            'shots': data
        }
        data['shots'].append(new_item)
        storyboard = data['shots']
    # 其他格式
    else:
        if 'storyboard' not in data:
            data['storyboard'] = []
        data['storyboard'].append(new_item)
        storyboard = data['storyboard']
    
    with open(json_file, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    return jsonify({'message': 'Storyboard item added', 'storyboard': storyboard})

# API: 更新 storyboard 项
@app.route('/api/projects/<project_name>/parts/<part_name>/storyboard/<shot_number>', methods=['PUT'])
def update_storyboard_item(project_name, part_name, shot_number):
    json_file = os.path.join(BASE_PATH, project_name, 'parts', f'{part_name}_storyboard.json')
    if not os.path.exists(json_file):
        return jsonify({'error': 'Part not found'}), 404
    
    with open(json_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # 获取 storyboard 数组
    if isinstance(data, dict) and 'shots' in data:
        storyboard = data['shots']
    elif isinstance(data, list):
        storyboard = data
    else:
        storyboard = data.get('storyboard', [])
    
    updated = False
    has_changes = False
    updates = request.json
    
    # 字段映射：前端字段名 -> 后端字段名
    field_mapping = {
        'description': 'story_content',
        'visualPrompts': 'image_prompt',
        'videoPrompt': 'video_prompt',
        'audio': 'narration_dialogue'
    }
    
    for i, item in enumerate(storyboard):
        if str(item.get('shot_number')) == str(shot_number):
            # 检查并更新提供的字段
            for frontend_field, backend_field in field_mapping.items():
                if frontend_field in updates:
                    new_value = updates[frontend_field]
                    old_value = item.get(backend_field, '')
                    
                    if new_value != old_value:
                        storyboard[i][backend_field] = new_value
                        has_changes = True
            
            updated = True
            break
    
    if not updated:
        return jsonify({'error': 'Shot not found'}), 404
    
    if has_changes:
        # 保存数据（保持原有格式）
        if isinstance(data, dict) and 'shots' in data:
            data['shots'] = storyboard
        elif isinstance(data, list):
            data = storyboard
        else:
            data['storyboard'] = storyboard
        
        with open(json_file, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        
        return jsonify({'message': 'Storyboard item updated', 'changed': True, 'item': storyboard[i]})
    else:
        return jsonify({'message': 'No changes detected', 'changed': False, 'item': storyboard[i]})

# API: 删除 storyboard 项
@app.route('/api/projects/<project_name>/parts/<part_name>/storyboard/<shot_number>', methods=['DELETE'])
def delete_storyboard_item(project_name, part_name, shot_number):
    json_file = os.path.join(BASE_PATH, project_name, 'parts', f'{part_name}_storyboard.json')
    if not os.path.exists(json_file):
        return jsonify({'error': 'Part not found'}), 404
    
    with open(json_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # 获取 storyboard 数组
    if isinstance(data, dict) and 'shots' in data:
        storyboard = data['shots']
    elif isinstance(data, list):
        storyboard = data
    else:
        storyboard = data.get('storyboard', [])
    
    new_storyboard = [item for item in storyboard if str(item.get('shot_number')) != str(shot_number)]
    
    if len(new_storyboard) == len(storyboard):
        return jsonify({'error': 'Shot not found'}), 404
    
    # 保存数据（保持原有格式）
    if isinstance(data, dict) and 'shots' in data:
        data['shots'] = new_storyboard
    elif isinstance(data, list):
        data = new_storyboard
    else:
        data['storyboard'] = new_storyboard
    
    with open(json_file, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    return jsonify({'message': 'Storyboard item deleted', 'storyboard': new_storyboard})

# API: 更新 summary.md
@app.route('/api/projects/<project_name>/parts/<part_name>/summary', methods=['PUT'])
def update_summary(project_name, part_name):
    summary_file = os.path.join(BASE_PATH, project_name, 'parts', f'{part_name}_summary.md')
    if not os.path.exists(summary_file):
        return jsonify({'error': 'Summary file not found'}), 404
    
    content = request.json.get('content', '')
    
    with open(summary_file, 'w', encoding='utf-8') as f:
        f.write(content)
    
    return jsonify({'message': 'Summary updated'})

# API: 重新生成 storyboard 项的某个字段
@app.route('/api/projects/<project_name>/parts/<part_name>/storyboard/<shot_number>/regenerate', methods=['POST'])
def regenerate_storyboard_field(project_name, part_name, shot_number):
    """
    重新生成指定镜头的某个字段
    请求体: { "field": "description" | "visualPrompts" | "videoPrompt" | "audio" }
    """
    json_file = os.path.join(BASE_PATH, project_name, 'parts', f'{part_name}_storyboard.json')
    if not os.path.exists(json_file):
        return jsonify({'error': 'Part not found'}), 404
    
    field = request.json.get('field')
    if not field:
        return jsonify({'error': 'Field parameter is required'}), 400
    
    # 字段映射
    field_mapping = {
        'description': 'story_content',
        'visualPrompts': 'image_prompt',
        'videoPrompt': 'video_prompt',
        'audio': 'narration_dialogue'
    }
    
    if field not in field_mapping:
        return jsonify({'error': 'Invalid field name'}), 400
    
    backend_field = field_mapping[field]
    
    with open(json_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # 获取 storyboard 数组
    if isinstance(data, dict) and 'shots' in data:
        storyboard = data['shots']
    elif isinstance(data, list):
        storyboard = data
    else:
        storyboard = data.get('storyboard', [])
    
    # 查找对应的镜头
    shot_item = None
    for item in storyboard:
        if str(item.get('shot_number')) == str(shot_number):
            shot_item = item
            break
    
    if not shot_item:
        return jsonify({'error': 'Shot not found'}), 404
    
    # TODO: 这里应该调用 AI 模型重新生成内容
    # 目前返回一个占位符，表示重新生成的内容
    regenerated_value = f"[重新生成的内容] {shot_item.get(backend_field, '')} (已更新)"
    
    # 更新字段
    shot_item[backend_field] = regenerated_value
    
    # 保存数据（保持原有格式）
    if isinstance(data, dict) and 'shots' in data:
        data['shots'] = storyboard
    elif isinstance(data, list):
        data = storyboard
    else:
        data['storyboard'] = storyboard
    
    with open(json_file, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    # 返回前端格式的字段名
    result = {field: regenerated_value}
    
    return jsonify(result)

# 提供静态文件
@app.route('/')
def index():
    return send_from_directory(BASE_PATH, 'index.html')

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)

# ==================== Character Management APIs ====================

# 角色数据存储路径
CHARACTERS_DIR = os.path.join(BASE_PATH, 'characters')
if not os.path.exists(CHARACTERS_DIR):
    os.makedirs(CHARACTERS_DIR)

# API: 获取所有角色
@app.route('/api/characters', methods=['GET'])
def get_characters():
    characters = []
    if os.path.exists(CHARACTERS_DIR):
        for filename in os.listdir(CHARACTERS_DIR):
            if filename.endswith('.json'):
                filepath = os.path.join(CHARACTERS_DIR, filename)
                with open(filepath, 'r', encoding='utf-8') as f:
                    character = json.load(f)
                    characters.append(character)
    return jsonify(sorted(characters, key=lambda x: x.get('createdAt', ''), reverse=True))

# API: 获取单个角色
@app.route('/api/characters/<character_id>', methods=['GET'])
def get_character(character_id):
    filepath = os.path.join(CHARACTERS_DIR, f'{character_id}.json')
    if not os.path.exists(filepath):
        return jsonify({'error': 'Character not found'}), 404
    
    with open(filepath, 'r', encoding='utf-8') as f:
        character = json.load(f)
    return jsonify(character)

# API: 创建角色
@app.route('/api/characters', methods=['POST'])
def create_character():
    from datetime import datetime
    import uuid
    
    data = request.json
    character_id = str(uuid.uuid4())
    
    character = {
        'id': character_id,
        'name': data.get('name', '未命名角色'),
        'description': data.get('description', ''),
        'imageUrl': None,
        'referenceImages': [],
        'prompt': '',
        'createdAt': datetime.now().isoformat(),
        'updatedAt': datetime.now().isoformat()
    }
    
    filepath = os.path.join(CHARACTERS_DIR, f'{character_id}.json')
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(character, f, ensure_ascii=False, indent=2)
    
    return jsonify(character), 201

# API: 更新角色
@app.route('/api/characters/<character_id>', methods=['PUT'])
def update_character(character_id):
    from datetime import datetime
    
    filepath = os.path.join(CHARACTERS_DIR, f'{character_id}.json')
    if not os.path.exists(filepath):
        return jsonify({'error': 'Character not found'}), 404
    
    with open(filepath, 'r', encoding='utf-8') as f:
        character = json.load(f)
    
    data = request.json
    if 'name' in data:
        character['name'] = data['name']
    if 'description' in data:
        character['description'] = data['description']
    if 'imageUrl' in data:
        character['imageUrl'] = data['imageUrl']
    if 'prompt' in data:
        character['prompt'] = data['prompt']
    
    character['updatedAt'] = datetime.now().isoformat()
    
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(character, f, ensure_ascii=False, indent=2)
    
    return jsonify(character)

# API: 删除角色
@app.route('/api/characters/<character_id>', methods=['DELETE'])
def delete_character(character_id):
    filepath = os.path.join(CHARACTERS_DIR, f'{character_id}.json')
    if not os.path.exists(filepath):
        return jsonify({'error': 'Character not found'}), 404
    
    # 删除角色文件
    os.remove(filepath)
    
    # 删除关联的图片文件（如果存在）
    image_dir = os.path.join(CHARACTERS_DIR, character_id)
    if os.path.exists(image_dir):
        import shutil
        shutil.rmtree(image_dir)
    
    return jsonify({'message': 'Character deleted'})

# API: 生成角色图像（使用 OpenAI）
@app.route('/api/characters/<character_id>/generate', methods=['POST'])
def generate_character_image(character_id):
    from datetime import datetime
    import base64
    
    filepath = os.path.join(CHARACTERS_DIR, f'{character_id}.json')
    if not os.path.exists(filepath):
        return jsonify({'error': 'Character not found'}), 404
    
    # 获取提示词
    prompt = request.form.get('prompt', '')
    if not prompt:
        return jsonify({'error': 'Prompt is required'}), 400
    
    # 获取参考图片
    reference_images = []
    for key in request.files:
        if key.startswith('reference_'):
            file = request.files[key]
            if file:
                # 保存参考图片
                image_dir = os.path.join(CHARACTERS_DIR, character_id, 'references')
                os.makedirs(image_dir, exist_ok=True)
                
                filename = f"{key}_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{file.filename}"
                image_path = os.path.join(image_dir, filename)
                file.save(image_path)
                reference_images.append(image_path)
    
    # TODO: 调用 OpenAI API 生成图像
    # 这里需要配置 OpenAI API Key 和调用 DALL-E 或其他图像生成模型
    # 示例代码（需要安装 openai 库）:
    """
    import openai
    openai.api_key = os.getenv('OPENAI_API_KEY')
    
    response = openai.Image.create(
        prompt=prompt,
        n=1,
        size="1024x1024"
    )
    image_url = response['data'][0]['url']
    """
    
    # 临时返回模拟数据
    # 在实际使用时，应该调用 OpenAI API 并保存生成的图像
    generated_image_url = f"https://via.placeholder.com/1024x1024.png?text={character_id}"
    
    # 更新角色数据
    with open(filepath, 'r', encoding='utf-8') as f:
        character = json.load(f)
    
    character['imageUrl'] = generated_image_url
    character['prompt'] = prompt
    character['referenceImages'] = reference_images
    character['updatedAt'] = datetime.now().isoformat()
    
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(character, f, ensure_ascii=False, indent=2)
    
    return jsonify({
        'imageUrl': generated_image_url,
        'message': 'Character image generated successfully'
    })
