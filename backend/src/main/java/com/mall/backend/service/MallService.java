package com.mall.backend.service;

import com.mall.backend.entity.Mall;
import com.mall.backend.repository.MallRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MallService {

    private final MallRepository mallRepository;

    public List<Mall> getAllMalls() {
        return mallRepository.findAll();
    }

    public Optional<Mall> getMallById(Long id) {
        return mallRepository.findById(id);
    }

    public Mall saveMall(Mall mall) {
        return mallRepository.save(mall);
    }

    public void deleteMall(Long id) {
        mallRepository.deleteById(id);
    }
}
