import copy

def generate_counterfactuals(features_dict, result):
    cf_scenarios = []

    if result['label'] == 'Từ chối':
        cf_scenarios.append({
            'title': 'Nếu vay ít hơn?',
            'changes': {'credit_amount': int(features_dict['credit_amount'] * 0.5)},
            'logic': 'Giảm 50% số tiền vay có thể giảm rủi ro'
        })
        cf_scenarios.append({
            'title': 'Nếu rút ngắn thời gian?',
            'changes': {'duration': max(6, int(features_dict['duration'] * 0.5))},
            'logic': 'Thời gian vay ngắn hơn giúp giảm rủi ro'
        })
        cf_scenarios.append({
            'title': 'Nếu có tài sản đảm bảo?',
            'changes': {'property': 'real_estate'},
            'logic': 'Tài sản đảm bảo làm tăng độ tin cậy'
        })
    else:
        cf_scenarios.append({
            'title': 'Nếu muốn vay thêm?',
            'changes': {'credit_amount': int(features_dict['credit_amount'] * 0.3)},
            'logic': 'Có thể vay thêm với hồ sơ hiện tại'
        })

    return cf_scenarios

def what_if(features_dict, changes):
    modified = copy.deepcopy(features_dict)
    for k, v in changes.items():
        modified[k] = v
    return modified
